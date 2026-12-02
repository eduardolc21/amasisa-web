// Full-page screenshots + console errors. Usage: node tools/screenshots.mjs <outdir> <path,...> [widths]
import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path';
import { start } from './serve.mjs';
const out = process.argv[2] || 'qa'; const paths = (process.argv[3] || '/fr/,/en/,/es/').split(','); const widths = (process.argv[4] || '390,1440').split(',').map(Number);
const motion = process.argv[5] || 'reduce';
fs.mkdirSync(out, { recursive: true });
const srv = await start(4174);
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });
const errors = [];
for (const p of paths) for (const w of widths) {
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(`${p} @${w}: ${m.text()}`); });
  page.on('pageerror', e => errors.push(`${p} @${w}: ${e.message}`));
  page.on('requestfailed', r => errors.push(`${p} @${w}: FAILED ${r.url()}`));
  page.on('response', r => { if (r.status() >= 400) errors.push(`${p} @${w}: ${r.status()} ${r.url()}`); });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: motion }]);
  await page.setViewport({ width: w, height: w < 600 ? 844 : 900, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:4174${p}`, { waitUntil: 'networkidle0' });
  await page.evaluate(async () => { await document.fonts.ready; document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }); for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } window.scrollTo(0, 0); await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); await new Promise(r => setTimeout(r, 300)); });
  const name = `${p.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'root'}-${w}.png`;
  await page.screenshot({ path: path.join(out, name), fullPage: true });
  await page.screenshot({ path: path.join(out, name.replace('.png', '-viewport.png')) });
  await page.close();
}
await browser.close(); srv.close();
fs.writeFileSync(path.join(out, 'console-errors.txt'), errors.join('\n') + '\n');
console.log('shots done; errors:', errors.length); errors.slice(0, 20).forEach(e => console.log(' ', e));
