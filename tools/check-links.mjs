// Checks every internal href/src in dist/*.html resolves to a file. Usage: node tools/check-links.mjs
import fs from 'node:fs'; import path from 'node:path';
const DIST = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../dist');
const files = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(DIST);
const bad = new Set(); let n = 0;
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    n++; let p = path.join(DIST, decodeURIComponent(m[1]));
    if (m[1].endsWith('/')) p = path.join(p, 'index.html');
    if (!fs.existsSync(p)) bad.add(`${m[1]}  (en ${path.relative(DIST, f)})`);
  }
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) for (const c of m[1].split(',')) { const u = c.trim().split(' ')[0]; n++; if (u.startsWith('/') && !fs.existsSync(path.join(DIST, u))) bad.add(u); }
}
console.log(`${files.length} páginas, ${n} enlaces internos, ${bad.size} rotos`); [...bad].slice(0, 30).forEach(b => console.log('  ✗', b));
process.exit(bad.size ? 1 : 0);
