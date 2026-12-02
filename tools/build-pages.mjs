// Vista previa para GitHub Pages: copia dist/ a dist-pages/ añadiendo el prefijo de subcarpeta
// a todas las rutas absolutas, y marca el sitio como noindex (no es el dominio de producción).
// Uso: node tools/build-pages.mjs /amasisa-web
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'dist'), OUT = path.join(ROOT, 'dist-pages');
const BASE = (process.argv[2] || '/amasisa-web').replace(/\/$/, '');
fs.rmSync(OUT, { recursive: true, force: true });
let changed = 0;
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const s = path.join(d, f), o = path.join(OUT, path.relative(SRC, s));
    if (fs.statSync(s).isDirectory()) { walk(s); continue; }
    fs.mkdirSync(path.dirname(o), { recursive: true });
    if (!/\.(html|css|js|txt)$/.test(f)) { fs.copyFileSync(s, o); continue; }
    let t = fs.readFileSync(s, 'utf8');
    t = t.replace(/(=\s*")\/(?!\/)/g, `$1${BASE}/`)                 // href="/…", src="/…", srcset="/…"
         .replace(/(,\s*)\/(?=assets\/)/g, `$1${BASE}/`)              // srcset entries after commas
         .replace(/url\(("?)\/(?!\/)/g, `url($1${BASE}/`)             // CSS url(/…)
         .replace(/url=\/(?!\/)/g, `url=${BASE}/`)                     // meta refresh
         .replace(/location\.replace\('\/'\+/g, `location.replace('${BASE}/'+`);
    if (f.endsWith('.html')) t = t.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex, nofollow">');
    if (f === 'robots.txt') t = 'User-agent: *\nDisallow: /\n';
    fs.writeFileSync(o, t); changed++;
  }
})(SRC);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.copyFileSync(path.join(OUT, 'index.html'), path.join(OUT, '404.html'));
console.log(`dist-pages listo (${changed} archivos reescritos, base ${BASE})`);
