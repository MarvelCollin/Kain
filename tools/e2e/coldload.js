import { launch, context, BASE, OUT } from './lib.js';
import fs from 'fs';
fs.mkdirSync(OUT, { recursive: true });
const pages = (process.argv[2] || '/,/collections/all,/products/linen-overshirt').split(',');
const widths = (process.argv[3] || '1440,768,390').split(',').map(Number);
const runs = Number(process.argv[4] || 5);
const browser = await launch();
const rows = [];
for (const width of widths) {
  const mobile = width < 700;
  const { ctx, page } = await context(browser, { width, height: mobile ? 844 : 900, mobile });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.addInitScript(() => {
    window.__cls = 0; window.__shifts = []; window.__lt = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (!e.hadRecentInput) { window.__cls += e.value; window.__shifts.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime), n: (e.sources || []).map((s) => s.node && (s.node.className || s.node.nodeName)).join('|').slice(0, 120) }); } } }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt = Math.max(window.__lt, e.duration); }).observe({ type: 'longtask', buffered: true });
    new PerformanceObserver((l) => { const e = l.getEntries().at(-1); window.__lcp = Math.round(e.startTime); window.__lcpEl = e.element ? (e.element.currentSrc || e.element.className || e.element.nodeName).toString().slice(-70) : ''; }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  for (const p of pages) {
    for (let i = 0; i < runs; i++) {
      const url = BASE + p;
      await page.goto(url, { waitUntil: 'commit' });
      await page.waitForTimeout(250);
      const early = await page.evaluate(() => {
        const css = [...document.styleSheets].length;
        const body = document.body && getComputedStyle(document.body);
        return { css, bg: body ? body.backgroundColor : '', font: body ? body.fontFamily.split(',')[0] : '' };
      }).catch(() => ({}));
      if (i === 0) await page.screenshot({ path: `${OUT}cold-${width}-${p.replace(/\W+/g, '_')}-early.jpg`, type: 'jpeg', quality: 45 }).catch(() => {});
      await page.waitForLoadState('load');
      await page.waitForTimeout(2500);
      const m = await page.evaluate(async () => {
        const w = document.querySelector('.page-wrapper');
        const sc = w && getComputedStyle(w).overflowY === 'auto' ? w : document.scrollingElement;
        sc.style.scrollBehavior = 'auto';
        const deltas = [];
        let last = performance.now();
        const end = Math.min(sc.scrollHeight - innerHeight, 6000);
        await new Promise((res) => {
          let y = 0;
          const tick = (t) => { deltas.push(t - last); last = t; y += 40; sc.scrollTop = y; if (y < end) requestAnimationFrame(tick); else res(); };
          requestAnimationFrame(tick);
        });
        await new Promise((r) => setTimeout(r, 600));
        deltas.shift();
        deltas.sort((a, b) => a - b);
        const p95 = deltas[Math.floor(deltas.length * 0.95)] || 0;
        const over = deltas.filter((d) => d > 34).length;
        return { cls: +window.__cls.toFixed(4), shifts: window.__shifts.slice(0, 3), lcp: window.__lcp, lcpEl: window.__lcpEl, lt: Math.round(window.__lt), frames: deltas.length, p95: +p95.toFixed(1), drops: over };
      });
      rows.push({ width, p, i, ...early, ...m });
      console.log(JSON.stringify({ width, p, i, ...early, ...m }));
    }
  }
  await ctx.close();
}
fs.writeFileSync(`${OUT}coldload.json`, JSON.stringify(rows, null, 1));
await browser.close();
