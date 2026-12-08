import { BASE, OUT, login } from './lib.js';
import { chromium } from 'playwright-core';
import fs from 'fs';
import { spawn, execFileSync } from 'child_process';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
const profile = `${OUT}lh-profile`;
fs.mkdirSync(OUT, { recursive: true });
fs.rmSync(profile, { recursive: true, force: true });

const chrome = spawn(CHROME, [`--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--headless=new', '--disable-quic', '--disable-blink-features=AutomationControlled', '--no-first-run', `--user-agent=${UA}`, 'about:blank'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));

const browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`);
const page = await browser.contexts()[0].newPage();
await login(page);
await page.close();
await browser.close().catch(() => {});

const pages = (process.argv[2] || 'home=/,collection=/collections/all,product=/products/linen-overshirt')
  .split(',')
  .map((p) => p.split('='));
const forms = (process.argv[3] || 'mobile,desktop').split(',');
const rows = [];
for (const [name, path] of pages) {
  for (const form of forms) {
    const out = `${OUT}lh-${name}-${form}.json`;
    const args = ['node_modules/lighthouse/cli/index.js', `${BASE}${path}`, '--quiet', '--output=json', `--output-path=${out}`, `--port=${PORT}`, '--disable-storage-reset', `--emulated-user-agent=${UA}`, '--only-categories=performance,accessibility,best-practices,seo'];
    if (form === 'desktop') args.push('--preset=desktop');
    try { execFileSync(process.execPath, args, { stdio: 'ignore' }); } catch (e) {}
    try {
      const r = JSON.parse(fs.readFileSync(out, 'utf8'));
      const s = (k) => Math.round(r.categories[k].score * 100);
      const a = r.audits;
      const onTheme = (a['network-requests'].details.items || []).some((i) => /\/assets\/kain\.css/.test(i.url));
      const failed = Object.entries(a).filter(([, v]) => v.score !== null && v.score < 0.9 && ['binary', 'numeric', 'metricSavings'].includes(v.scoreDisplayMode)).map(([k]) => k);
      rows.push(`${name} ${form}: perf ${s('performance')} a11y ${s('accessibility')} bp ${s('best-practices')} seo ${s('seo')} | LCP ${a['largest-contentful-paint'].displayValue} CLS ${a['cumulative-layout-shift'].displayValue} TBT ${a['total-blocking-time'].displayValue} | ${r.finalDisplayedUrl.replace(BASE, '')} theme ${onTheme ? 'kain' : 'NOT KAIN'} | below 90: ${failed.join(' ')}`);
    } catch (e) { rows.push(`${name} ${form}: failed ${e.message.slice(0, 80)}`); }
    console.log(rows.at(-1));
  }
}
chrome.kill();
