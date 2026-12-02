// Shared page chrome: <head>, header, woven warp strip, footer.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, LANGS, C, esc, ui, url, absolute, get } from './core.js';

// ---------- logo (official SVG; variants only change fill colour, never geometry)
const rawLogo = fs.readFileSync(path.join(ROOT, 'source/img-web/AmasisaLogoColoUpdate.svg'), 'utf8')
  .replace(/<\?xml[^>]*>/, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<style[\s\S]*?<\/style>/, '')
  .replace(/\s(id|x|y|style|xml:space|version|enable-background)="[^"]*"/g, '')
  .replace(/xmlns:xlink="[^"]*"/, '').replace(/width="[^"]*"\s*height="[^"]*"/, '')
  .replace(/class="st0"/g, 'class="lg-word"').replace(/class="st1"/g, 'class="lg-leaf1"').replace(/class="st2"/g, 'class="lg-leaf2"')
  .replace(/<g>\s*<\/g>/g, '').replace(/\s+/g, ' ').trim();
const BUTTERFLY = (rawLogo.match(/<path class="lg-leaf1" d="M383[^"]*"/) || [''])[0];

export function logo({ variant = 'color', label = 'AMASISA' } = {}) {
  return rawLogo.replace('<svg', `<svg class="logo logo--${variant}" role="img" aria-label="${esc(label)}" focusable="false"`);
}
export function butterfly(cls = '') {
  return `<svg class="butterfly ${cls}" viewBox="372 52 100 80" aria-hidden="true" focusable="false">${BUTTERFLY.replace('class="lg-leaf1"', '')}/></svg>`;
}

// ---------- icons (authored, 1.5px stroke, 24 grid)
export const icon = {
  arrowRight: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
  arrowDown: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4v15M6 13l6 6 6-6"/></svg>',
  arrowLeft: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>',
  external: '<svg class="ic ic--sm" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5h10v10M19 5 6 18"/></svg>',
  menu: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 8h18M3 16h18"/></svg>',
  close: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5 5 19"/></svg>'
};

const LANG_NAMES = { fr: 'Français', en: 'English', es: 'Español' };
const NAV = ['amasisa', 'projects', 'services', 'cacao', 'specs', 'nuts', 'news', 'contact'];

/** Grouped navigation (same structure as the current site). Sub-items point to sections of the parent page. */
export const GROUPS = [
  { id: 'amasisa', route: 'amasisa', subs: [['philosophy', 'amasisa'], ['knowhow', 'amasisa'], ['team', 'amasisa']] },
  { id: 'projects', route: 'projects', subs: [['peru', 'projects'], ['france', 'projects'], ['guiana', 'projects']] },
  { id: 'services', route: 'services', subs: [['value_chains', 'services'], ['agro_services', 'services'], ['innovation', 'services'], ['trade', 'services']] },
  { id: 'products', route: null, subs: [['cacao', 'cacao'], ['specs', 'specs'], ['nuts', 'nuts']] },
  { id: 'news', route: 'news', subs: [] },
  { id: 'contact', route: 'contact', subs: [] }
];
const ROUTE_KEYS = ['cacao', 'specs', 'nuts'];
/** label + href of a sub-item: route pages use the nav label; sections use the official page title */
export function subLink(lang, [key, route]) {
  if (ROUTE_KEYS.includes(key)) return { label: ui(lang, `nav.${key}`), href: url(lang, route) };
  return { label: C[lang].pages[key].title, href: `${url(lang, route)}#${key.replace('_', '-')}` };
}
const groupLabel = (lang, g) => ui(lang, `nav.${g.id}`);
const groupActive = (g, page) => g.route === page || g.subs.some(([k, r]) => r === page);
const chevron = '<svg class="ic ic--sm nav-chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';

/** alternates: {fr:'/fr/..', en:'/en/..', es:'/es/..'} for the current page */
export function head({ lang, title, description, alternates, image = '/assets/og/amasisa-og.jpg', type = 'website', schema = [], preload = '' }) {
  const canonical = absolute(alternates[lang]);
  const hreflang = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${absolute(alternates[l])}">`).join('')
    + `<link rel="alternate" hreflang="x-default" href="${absolute(alternates.fr)}">`;
  const ogLocale = { fr: 'fr_FR', en: 'en_GB', es: 'es_ES' };
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${hreflang}
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="AMASISA">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${absolute(image)}">
<meta property="og:locale" content="${ogLocale[lang]}">
${LANGS.filter(l => l !== lang).map(l => `<meta property="og:locale:alternate" content="${ogLocale[l]}">`).join('')}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#003333">
<link rel="icon" href="/assets/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/brand/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/sofia-sans-extra-condensed-300-800-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/lato-400-latin.woff2" as="font" type="font/woff2" crossorigin>
${preload}
<link rel="stylesheet" href="/assets/css/main.css">
<script src="/assets/js/main.js" defer></script>
${schema.map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
</head>`;
}

export function header({ lang, page, alternates }) {
  const desk = GROUPS.map(g => {
    const cur = groupActive(g, page) ? ' aria-current="page"' : '';
    if (!g.subs.length) return `<li class="nav-group"><a class="nav-top" href="${url(lang, g.route)}"${cur}>${esc(groupLabel(lang, g))}</a></li>`;
    const subs = g.subs.map(sb => { const l = subLink(lang, sb); return `<li><a href="${l.href}">${esc(l.label)}</a></li>`; }).join('');
    const overview = g.route ? `<li class="nav-sub__all"><a href="${url(lang, g.route)}">${esc(groupLabel(lang, g))}</a></li>` : '';
    return `<li class="nav-group" data-nav-group><button class="nav-top" type="button" aria-expanded="false" aria-controls="sub-${g.id}"${cur}>${esc(groupLabel(lang, g))}${chevron}</button><div class="nav-sub" id="sub-${g.id}"><ul>${overview}${subs}</ul></div></li>`;
  }).join('');
  const mobile = GROUPS.map(g => {
    const top = g.route ? `<a class="menu-panel__top" href="${url(lang, g.route)}">${esc(groupLabel(lang, g))}</a>` : `<span class="menu-panel__top">${esc(groupLabel(lang, g))}</span>`;
    const subs = g.subs.length ? `<ul class="menu-panel__subs">${g.subs.map(sb => { const l = subLink(lang, sb); return `<li><a href="${l.href}">${esc(l.label)}</a></li>`; }).join('')}</ul>` : '';
    return `<li>${top}${subs}</li>`;
  }).join('');
  const langs = LANGS.map(l => `<a href="${alternates[l]}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''} title="${LANG_NAMES[l]}">${l.toUpperCase()}</a>`).join('<span aria-hidden="true">·</span>');
  return `<a class="skip-link" href="#main">${esc(ui(lang, 'nav.skip'))}</a>
<header class="site-header" data-header>
  <a class="site-header__brand" href="${url(lang, 'home')}">${logo({ variant: 'white', label: ui(lang, 'nav.home') })}</a>
  <nav class="site-nav" aria-label="${esc(ui(lang, 'nav.menu'))}"><ul>${desk}</ul></nav>
  <div class="lang-switch" role="group" aria-label="${esc(ui(lang, 'nav.lang_label'))}">${langs}</div>
  <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu-panel" data-menu-toggle>
    <span class="menu-toggle__open">${icon.menu}<span>${esc(ui(lang, 'nav.menu'))}</span></span>
    <span class="menu-toggle__close">${icon.close}<span>${esc(ui(lang, 'nav.close'))}</span></span>
  </button>
</header>
<div class="menu-panel" id="menu-panel" data-menu-panel hidden>
  <nav aria-label="${esc(ui(lang, 'nav.menu'))}"><ul class="menu-panel__list">${mobile}</ul></nav>
  <div class="menu-panel__lang">${langs}</div>
</div>`;
}

/** Woven warp strip; chapters = [{id,label}] */
export function warp({ lang, chapters }) {
  return `<nav class="warp" aria-label="${esc(ui(lang, 'nav.chapters'))}" data-warp>
  <div class="warp__weave" aria-hidden="true"><div class="warp__bare"></div><div class="warp__full"></div></div>
  <ol class="warp__list">${chapters.map(c => `<li><a href="#${c.id}" data-warp-link="${c.id}"><span>${esc(c.label)}</span></a></li>`).join('')}</ol>
</nav>`;
}

/** Translated footer (fixes the current site, which shows French in EN/ES) */
export function footer({ lang }) {
  const d = C[lang];
  const home = d.pages.home.blocks;
  const tagline = ['b001_h1', 'b002_h1', 'b003_h1', 'b004_h1', 'b005_h1'].map(k => home[k].text).join(' ').replace(/\s+/g, ' ');
  const pe = d.catalog.contact.peru, fr = d.catalog.contact.france;
  const latest = Object.entries(d.articles).slice(0, 3);
  const soc = d.site.social;
  const tel = p => `<a href="tel:${p.replace(/[^+\d]/g, '')}">${esc(p)}</a>`;
  return `<footer class="site-footer" data-chapter-theme="deep">
  <div class="site-footer__inner">
    <div class="site-footer__brand">
      <a href="${url(lang, 'home')}" class="site-footer__logo">${logo({ variant: 'white', label: ui(lang, 'nav.home') })}</a>
      <p>${esc(tagline)}.</p>
    </div>
    <nav class="site-footer__nav" aria-labelledby="ft-nav"><h2 id="ft-nav">${esc(ui(lang, 'footer.navigation'))}</h2>
      <ul>${GROUPS.map(g => { const l = g.route ? { href: url(lang, g.route), label: groupLabel(lang, g) } : subLink(lang, g.subs[0]); return `<li><a href="${l.href}">${esc(g.route ? l.label : groupLabel(lang, g))}</a></li>`; }).join('')}</ul></nav>
    <div class="site-footer__latest"><h2>${esc(ui(lang, 'footer.latest'))}</h2>
      <ul>${latest.map(([slug, a]) => `<li><a href="${url(lang, 'news', articleSlug(lang, slug))}">${esc(a.title || C.fr.articles[slug].title)}</a></li>`).join('')}</ul></div>
    <address class="site-footer__contact">
      <h2>${esc(ui(lang, 'footer.peru'))}</h2>
      <p><strong>${esc(pe.name)}</strong><br>${esc(pe.ruc)}<br>${esc(pe.address)}<br><a href="mailto:${pe.email}">${esc(pe.email)}</a><br>${pe.phones.map(tel).join(' / ')}</p>
      <h2>${esc(ui(lang, 'footer.france'))}</h2>
      <p><strong>${esc(fr.name)}</strong><br>${esc(fr.address)}<br><a href="mailto:${fr.email}">${esc(fr.email)}</a><br>${fr.phones.map(tel).join(' / ')}</p>
    </address>
    <div class="site-footer__social"><h2>${esc(ui(lang, 'footer.connected'))}</h2>
      <ul>${[['facebook', 'Facebook'], ['twitter', 'X (Twitter)'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn']].map(([k, n]) => `<li><a href="${soc[k]}" rel="noopener" target="_blank">${n}${icon.external}</a></li>`).join('')}</ul></div>
  </div>
  <div class="site-footer__base">
    <p>© ${new Date().getFullYear()} AMASISA. ${esc(ui(lang, 'footer.rights'))}</p>
    <ul><li><a href="${url(lang, 'legal')}">${esc(ui(lang, 'nav.legal'))}</a></li><li><a href="${url(lang, 'cookies')}">${esc(ui(lang, 'nav.cookies'))}</a></li></ul>
  </div>
</footer>`;
}

/** Article slug per language: the language's original slug when it exists, else the French one */
export function articleSlug(lang, frSlug) {
  const a = C[lang].articles[frSlug];
  const src = a?.source_url;
  return src ? src.replace(/\/$/, '').split('/').pop() : frSlug;
}

export function page({ lang, page: pageId, alternates, title, description, schema, preload, chapters, body }) {
  return `${head({ lang, title, description, alternates, schema, preload })}
<body class="page-${pageId}">
${header({ lang, page: pageId, alternates })}
${chapters ? warp({ lang, chapters }) : ''}
<main id="main" tabindex="-1">
${body}
</main>
${footer({ lang })}
</body>
</html>
`;
}

export { get };
