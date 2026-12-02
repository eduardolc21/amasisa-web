// Core helpers shared by every page template: content access, routing, escaping, responsive images.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const LANGS = ['fr', 'en', 'es'];
export const DEFAULT_LANG = 'fr';
export const C = Object.fromEntries(LANGS.map(l => [l, JSON.parse(fs.readFileSync(path.join(ROOT, `content/${l}.json`), 'utf8'))]));
export const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));

/** HTML-escape text content */
export const esc = (s = '') => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Deep get: get(obj, 'a.b.c') */
export const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);

/** UI string for a language (throws on missing key so gaps never ship silently) */
export function ui(lang, key) {
  const v = get(C[lang].ui, key);
  if (v == null) throw new Error(`Missing ui string ${key} (${lang})`);
  return v;
}

/** Alt text for an image file (keys contain dots, so no deep get) */
export function altOf(lang, name) {
  const v = C[lang].ui.alts[name];
  if (v == null) throw new Error(`Missing alt for ${name} (${lang})`);
  return v;
}

/** Block text of a crawled page, by key (e.g. pages.home b001_h1) */
export function block(lang, page, key) {
  const b = C[lang].pages[page]?.blocks?.[key];
  if (!b) throw new Error(`Missing block ${page}.${key} (${lang})`);
  return b;
}

/** First sentence of an official text (used for teasers; the full text lives on its own page) */
export function firstSentence(s = '') {
  const m = String(s).match(/^.+?[.!?…](?=\s+[A-ZÀ-ÖØ-Þ«“"]|$)/u);
  return (m ? m[0] : s).trim();
}

/** Public URL of a page in a language */
export function url(lang, page, sub = '') {
  const slug = ui(lang, `routes.${page}`);
  return `/${lang}/${slug ? slug + '/' : ''}${sub ? sub.replace(/^\/|\/$/g, '') + '/' : ''}`;
}

export const absolute = p => CONFIG.siteUrl.replace(/\/$/, '') + p;

// ---------------------------------------------------------------- images
const IMG_DIRS = ['source/img-web', 'source/img-catalogo', 'source/img-catalogo/recortes', 'source/brand'].map(d => path.join(ROOT, d));
const meta = new Map();     // name -> {file,width,height,hasAlpha}
const jobs = new Map();     // name -> Set(widths)

export async function scanImages() {
  for (const dir of IMG_DIRS) {
    for (const f of fs.readdirSync(dir)) {
      if (!/\.(jpe?g|png|webp)$/i.test(f) || meta.has(f)) continue;
      const file = path.join(dir, f);
      try { const m = await sharp(file).metadata(); meta.set(f, { file, width: m.width, height: m.height, hasAlpha: !!m.hasAlpha }); } catch { /* skip */ }
    }
  }
}

const slugName = n => n.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * <picture> with AVIF + WebP srcset. Widths are capped at the source width.
 * opts: alt (required, may be '' only when decorative), sizes, widths, eager, cls, imgCls, priority
 */
export function pic(name, { alt, sizes = '100vw', widths = [480, 800, 1200, 1600], eager = false, priority = false, cls = '', imgCls = '', decorative = false } = {}) {
  const m = meta.get(name);
  if (!m) throw new Error(`Image not found in sources: ${name}`);
  if (alt == null && !decorative) throw new Error(`Missing alt for ${name}`);
  const ws = [...new Set(widths.map(w => Math.min(w, m.width)))].sort((a, b) => a - b);
  if (!jobs.has(name)) jobs.set(name, new Set());
  ws.forEach(w => jobs.get(name).add(w));
  const base = slugName(name);
  const set = ext => ws.map(w => `/assets/img/${base}-${w}.${ext} ${w}w`).join(', ');
  const h = Math.round(m.height * ws[ws.length - 1] / m.width);
  return `<picture${cls ? ` class="${cls}"` : ''}><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="/assets/img/${base}-${ws[ws.length - 1]}.webp" width="${ws[ws.length - 1]}" height="${h}" alt="${decorative ? '' : esc(alt)}"${imgCls ? ` class="${imgCls}"` : ''} ${eager ? 'loading="eager"' : 'loading="lazy"'} decoding="async"${priority ? ' fetchpriority="high"' : ''}></picture>`;
}

/** srcset string for <link rel=preload imagesrcset> */
export function preloadSet(name, widths, ext = 'avif') {
  const m = meta.get(name); const base = slugName(name);
  return [...new Set(widths.map(w => Math.min(w, m.width)))].map(w => `/assets/img/${base}-${w}.${ext} ${w}w`).join(', ');
}

export async function processImages(outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  let made = 0;
  for (const [name, widths] of jobs) {
    const m = meta.get(name); const base = slugName(name);
    for (const w of widths) {
      for (const ext of ['avif', 'webp']) {
        const out = path.join(outDir, `${base}-${w}.${ext}`);
        if (fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(m.file).mtimeMs) continue;
        let p = sharp(m.file).resize({ width: w, withoutEnlargement: true });
        p = ext === 'avif' ? p.avif({ quality: m.hasAlpha ? 60 : 52, effort: 4 }) : p.webp({ quality: m.hasAlpha ? 82 : 76, alphaQuality: 90 });
        await p.toFile(out); made++;
      }
    }
  }
  return made;
}

export const imageMeta = name => meta.get(name);
