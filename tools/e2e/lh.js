import { launch, context, BASE, THEME, OUT } from './lib.js';
import fs from 'fs';
import { execFileSync } from 'child_process';
const browser = await launch();
const { ctx } = await context(browser, {});
const cookies = await ctx.cookies(BASE);
await browser.close();
const header = cookies.map((c) => `${c.name}=${c.value}`).join('; ');
const headersFile = `${OUT}lh-headers.json`;
fs.writeFileSync(headersFile, JSON.stringify({ Cookie: header }));
const pages = { home: '/', collection: '/collections/all', product: '/products/linen-overshirt' };
const rows = [];
for (const [name, path] of Object.entries(pages)) {
  for (const form of ['mobile', 'desktop']) {
    const out = `${OUT}lh-${name}-${form}.json`;
    const args = ['node_modules/lighthouse/cli/index.js', `${BASE}${path}${path.includes('?') ? '&' : '?'}preview_theme_id=${THEME}&pb=0`, '--quiet', '--output=json', `--output-path=${out}`, `--extra-headers=${headersFile}`, '--chrome-flags=--headless=new --disable-quic', '--only-categories=performance,accessibility,best-practices,seo'];
    if (form === 'desktop') args.push('--preset=desktop');
    try { execFileSync(process.execPath, args, { stdio: 'ignore', env: { ...process.env, CHROME_PATH: 'C:/Program Files/Google/Chrome/Application/chrome.exe' } }); } catch (e) {}
    try {
      const r = JSON.parse(fs.readFileSync(out, 'utf8'));
      const s = (k) => Math.round(r.categories[k].score * 100);
      const a = r.audits;
      rows.push(`${name} ${form}: perf ${s('performance')} a11y ${s('accessibility')} bp ${s('best-practices')} seo ${s('seo')} | LCP ${a['largest-contentful-paint'].displayValue} CLS ${a['cumulative-layout-shift'].displayValue} TBT ${a['total-blocking-time'].displayValue}`);
    } catch (e) { rows.push(`${name} ${form}: failed ${e.message.slice(0, 80)}`); }
    console.log(rows.at(-1));
  }
}
fs.unlinkSync(headersFile);
