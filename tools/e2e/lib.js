import { chromium } from 'playwright-core';

export const BASE = 'https://kain-studio-ej9q0361.myshopify.com';
export const THEME = '191331303496';
export const OUT = new URL('./out/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');

export async function launch() {
  return chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--disable-quic', '--disable-blink-features=AutomationControlled'] });
}

export async function context(browser, { width = 1440, height = 900, mobile = false, reducedMotion = 'no-preference' } = {}) {
  const major = browser.version().split('.')[0];
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion,
    userAgent: mobile
      ? `Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Mobile Safari/537.36`
      : `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`,
  });
  const page = await ctx.newPage();
  await login(page);
  return { ctx, page };
}

export async function login(page) {
  const goto = page.goto.bind(page);
  page.goto = async (url, options) => {
    const response = await goto(url, options).catch(async (error) => {
      if (!/interrupted by another navigation/.test(error.message)) throw error;
      await page.waitForLoadState('domcontentloaded');
      return null;
    });
    await clearChallenge(page);
    return response;
  };
  for (let attempt = 0; attempt < 4; attempt++) {
    await page.goto(`${BASE}/password`, { waitUntil: 'domcontentloaded' });
    const pw = page.locator('input[type="password"]');
    if (await pw.count()) {
      await pw.first().fill(process.env.KAIN_STORE_PASSWORD || '');
      await Promise.all([page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}), pw.first().press('Enter')]);
      await clearChallenge(page);
    }
    await page.goto(`${BASE}/?preview_theme_id=${THEME}&pb=0`, { waitUntil: 'load' });
    const themeId = await page.evaluate(() => window.Shopify && Shopify.theme && Shopify.theme.id).catch(() => null);
    if (String(themeId) === THEME && !page.url().includes('/password')) return;
    await page.waitForTimeout(3000);
  }
  throw new Error('could not open the preview theme behind the storefront password');
}

export async function clearChallenge(page, timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const title = await page.title().catch(() => '');
    if (!/just a moment|verifying your connection/i.test(title)) {
      if (Date.now() - start > 500) await page.waitForLoadState('load').catch(() => {});
      return;
    }
    await page.waitForTimeout(1000);
  }
  throw new Error('storefront challenge did not clear');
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
