// Boot e2e: page renders in he, no console errors, axe has zero violations, no horizontal scroll at 320 px.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { serve } from '../scripts/serve.mjs';
const server = await serve('web', 8099);
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let bad = 0; const fail = (m) => { console.error('✖', m); bad++; };
for (const [locale, theme] of [['he', 'light'], ['en', 'dark']]) {
  const ctx = await browser.newContext({ locale, colorScheme: theme, viewport: { width: 320, height: 640 } });
  const page = await ctx.newPage(); const errs = [];
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text())); page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('http://localhost:8099/'); await page.waitForSelector('h1');
  if ((await page.textContent('h1')) !== 'myMan') fail(`${locale}: title`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail(`${locale}: horizontal scroll at 320px`);
  await page.evaluate(readFileSync('node_modules/axe-core/axe.min.js', 'utf8')); // evaluate, not addScriptTag (CSP)
  const res = await page.evaluate(() => axe.run());
  if (res.violations.length) fail(`${locale}/${theme}: axe ${res.violations.map((v) => v.id)}`);
  if (errs.length) fail(`${locale}: console errors ${errs}`);
  await ctx.close();
}
await browser.close(); server.close();
console.log(bad ? `${bad} e2e problem(s)` : 'e2e ok'); process.exit(bad ? 1 : 0);
