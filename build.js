// AMASISA static site builder.
// Usage: node build.js   → writes dist/{fr,en,es}/…, dist/index.html, dist/assets/…
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { ROOT, LANGS, scanImages, processImages } from './src/lib/core.js';

const DIST = path.join(ROOT, 'dist');
const t0 = Date.now();

function copyDir(src, dst, filter = () => true) {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), d = path.join(dst, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d, filter);
    else if (filter(f)) fs.copyFileSync(s, d);
  }
}
function write(rel, content) {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

await scanImages();

// ---------- pages
const pages = [];
const home = await import('./src/pages/home.js');
for (const lang of LANGS) pages.push([`${lang}/index.html`, home.render(lang)]);
const stub = await import('./src/pages/stub.js');
for (const lang of LANGS) pages.push(...stub.renderAll(lang));

// clean html outputs (keep processed image cache)
for (const l of LANGS) fs.rmSync(path.join(DIST, l), { recursive: true, force: true });
for (const [rel, html] of pages) write(rel, html);

// ---------- root language redirect (FR default)
write('index.html', `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AMASISA</title>
<link rel="alternate" hreflang="fr" href="/fr/"><link rel="alternate" hreflang="en" href="/en/"><link rel="alternate" hreflang="es" href="/es/"><link rel="alternate" hreflang="x-default" href="/fr/">
<script>(function(){var a=(navigator.languages||[navigator.language||'fr']).map(function(x){return String(x).slice(0,2).toLowerCase()});var l='fr';for(var i=0;i<a.length;i++){if(a[i]==='fr'||a[i]==='en'||a[i]==='es'){l=a[i];break;}}location.replace('/'+l+'/');})();</script>
<noscript><meta http-equiv="refresh" content="0; url=/fr/"></noscript>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#003333;color:#f2e6d9;display:grid;place-items:center;min-height:100vh;margin:0}a{color:#66cc99}</style>
</head><body><p><a href="/fr/" hreflang="fr" lang="fr">Français</a> · <a href="/en/" hreflang="en" lang="en">English</a> · <a href="/es/" hreflang="es" lang="es">Español</a></p></body></html>
`);

// ---------- static assets
copyDir(path.join(ROOT, 'src/fonts'), path.join(DIST, 'assets/fonts'), f => f.endsWith('.woff2') || f.startsWith('OFL'));
fs.mkdirSync(path.join(DIST, 'assets/css'), { recursive: true });
const fontsCss = fs.readFileSync(path.join(ROOT, 'src/fonts/fonts.css'), 'utf8');
fs.writeFileSync(path.join(DIST, 'assets/css/main.css'), fontsCss + '\n' + fs.readFileSync(path.join(ROOT, 'src/css/main.css'), 'utf8'));
copyDir(path.join(ROOT, 'src/js'), path.join(DIST, 'assets/js'));
fs.copyFileSync(path.join(ROOT, 'src/config.js'), path.join(DIST, 'config.js'));
copyDir(path.join(ROOT, 'src/static'), DIST);

// ---------- brand assets (favicons, logo, OG image) — generated from the official SVG, colours only
const brandDir = path.join(DIST, 'assets/brand');
fs.mkdirSync(brandDir, { recursive: true });
const logoSvg = fs.readFileSync(path.join(ROOT, 'source/img-web/AmasisaLogoColoUpdate.svg'), 'utf8');
fs.writeFileSync(path.join(brandDir, 'amasisa-logo.svg'), logoSvg);
const butterflyPath = logoSvg.match(/<path class="st1" d="M383[^"]*"/)[0].replace('class="st1"', 'fill="#66cc99"');
fs.writeFileSync(path.join(brandDir, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="377 47 90 90"><rect x="377" y="47" width="90" height="90" rx="12" fill="#003333"/>${butterflyPath}/></svg>`);
const favSq = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="377 47 90 90"><rect x="377" y="47" width="90" height="90" fill="#003333"/>${butterflyPath}/></svg>`);
await sharp(favSq).resize(32, 32).png().toFile(path.join(brandDir, 'favicon-32.png'));
await sharp(favSq).resize(180, 180).png().toFile(path.join(brandDir, 'apple-touch-icon.png'));
// Open Graph image: hero photo + teal veil + white logo
const ogDir = path.join(DIST, 'assets/og'); fs.mkdirSync(ogDir, { recursive: true });
const whiteLogo = Buffer.from(logoSvg.replace(/\.st0\{fill:#[0-9a-f]+;\}/i, '.st0{fill:#ffffff;}').replace(/\.st1\{fill:#[0-9a-f]+;\}/i, '.st1{fill:#ffffff;}').replace(/\.st2\{fill:#[0-9a-f]+;\}/i, '.st2{fill:#ffffff;}'));
const ogLogo = await sharp(whiteLogo).resize({ width: 300 }).png().toBuffer();
const veil = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#003333" fill-opacity="0.62"/></svg>');
await sharp(path.join(ROOT, 'source/img-web/amasisa.jpg')).resize(1200, 630, { fit: 'cover' })
  .composite([{ input: veil }, { input: ogLogo, gravity: 'center' }]).jpeg({ quality: 82 }).toFile(path.join(ogDir, 'amasisa-og.jpg'));

const made = await processImages(path.join(DIST, 'assets/img'));
console.log(`built ${pages.length} pages, ${made} image variants in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
