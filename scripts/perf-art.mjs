// Performance probe for the animated avatars: a list with 24 people (all 12 animated characters twice), CPU throttled 4x like a mid-range phone.
// Reports long tasks, frame rate, JS heap and the decoded size of the strips. Usage: CHROMIUM_PATH=... node scripts/perf-art.mjs
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { ANIM } from '../web/js/artList.js';
const server = await serve('web', 8098);
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const ctx = await browser.newContext({ locale: 'he', viewport: { width: 360, height: 780 }, deviceScaleFactor: 2 });
const chars = Object.keys(ANIM);
const people = Array.from({ length: 24 }, (_, i) => ({ id: 'p' + i, name: 'איש ' + i, phones: ['050123456' + (i % 10)], emails: [], avatar: chars[i % 12], contactKey: '', group: 'family', action: 'call', drive: false, ring: i % 3 ? '' : 'neon' }));
await ctx.addInitScript((st) => localStorage.setItem('myman.state.v1', JSON.stringify(st)), { v: 1, groups: [{ id: 'family', name: 'משפחה', color: 'coral' }], people });
const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await cdp.send('Performance.enable');
await page.addInitScript(() => { window.__lt = 0; window.__ltMax = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__lt++; window.__ltMax = Math.max(window.__ltMax, e.duration); })).observe({ entryTypes: ['longtask'] }); });
await page.goto('http://localhost:8098/'); await page.waitForSelector('.person .sprite'); await page.waitForTimeout(1500);
const t0 = (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value;
const fps = await page.evaluate(() => new Promise((res) => { let n = 0; const s = performance.now(); const f = () => { n++; if (performance.now() - s < 4000) requestAnimationFrame(f); else res(n / 4); }; requestAnimationFrame(f); }));
const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
const lt = await page.evaluate(() => [window.__lt, Math.round(window.__ltMax)]);
const strips = await page.evaluate(() => [...new Set([...document.querySelectorAll('.sprite')].map((e) => e.style.backgroundImage))].length);
console.log(JSON.stringify({ sprites: await page.locator('.sprite').count(), distinctStrips: strips, estDecodedMB: +(strips * 2304 * 192 * 4 / 1048576).toFixed(1), fpsAt4xThrottle: fps, longTasks: lt[0], longestMs: lt[1], busyMsPer4s: Math.round((m.TaskDuration - t0) * 1000), jsHeapMB: +(m.JSHeapUsedSize / 1048576).toFixed(1) }));
await browser.close(); server.close();
