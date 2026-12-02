// Provisional pages so every menu link works until the full templates are built.
// Section pages: title + anchors for their sub-sections + notice. News: real list and real articles.
import { C, LANGS, esc, ui, url, pic, altOf } from '../lib/core.js';
import { page, icon, GROUPS, subLink, articleSlug } from '../lib/layout.js';

const ROUTES = ['amasisa', 'projects', 'services', 'cacao', 'specs', 'nuts', 'contact', 'legal', 'cookies'];

function sectionPage(lang, route) {
  const alternates = Object.fromEntries(LANGS.map(l => [l, url(l, route)]));
  const group = GROUPS.find(g => g.route === route);
  const subs = (group?.subs || []).map(sb => ({ id: sb[0].replace('_', '-'), ...subLink(lang, sb) }));
  const title = ui(lang, `nav.${route}`);
  const body = `<section class="stub" data-theme="deep">
  <div class="stub__inner">
    <h1 class="stub__title">${esc(title)}</h1>
    ${subs.length ? `<h2 class="stub__label">${esc(ui(lang, 'wip.sections'))}</h2><ul class="stub__subs">${subs.map(s => `<li id="${s.id}"><span>${esc(s.label)}</span></li>`).join('')}</ul>` : ''}
    <p class="stub__note">${esc(ui(lang, 'wip.text'))}</p>
    <a class="btn btn--cream" href="${url(lang, 'home')}">${esc(ui(lang, 'wip.back'))}${icon.arrowRight}</a>
  </div>
</section>`;
  return page({ lang, page: route, alternates, title: `${title} – AMASISA`, description: ui(lang, 'meta.home_description'), body });
}

function hasLang(lang, slug) { return !!C[lang].articles[slug].source_url; }

function newsIndex(lang) {
  const alternates = Object.fromEntries(LANGS.map(l => [l, url(l, 'news')]));
  const items = Object.entries(C.fr.articles).map(([slug, frA]) => {
    const a = hasLang(lang, slug) ? C[lang].articles[slug] : frA;
    const fr = !hasLang(lang, slug) && lang !== 'fr';
    return `<li class="stub-news__item"><time datetime="${frA.published}">${frA.published.split('-').reverse().join('.')}</time>
      <a href="${url(lang, 'news', articleSlug(lang, slug))}"${fr ? ' hreflang="fr" lang="fr"' : ''}>${esc(a.title)}</a>${fr ? `<span class="stub-news__fr">FR</span>` : ''}</li>`;
  }).join('');
  const body = `<section class="stub stub--light" data-theme="light">
  <div class="stub__inner">
    <h1 class="stub__title">${esc(ui(lang, 'nav.news'))}</h1>
    <ol class="stub-news">${items}</ol>
  </div>
</section>`;
  return page({ lang, page: 'news', alternates, title: `${ui(lang, 'nav.news')} – AMASISA`, description: ui(lang, 'meta.home_description'), body });
}

function renderBlock(b, fr) {
  const L = fr ? ' lang="fr"' : '';
  if (!b) return '';
  if (b.t === 'img') return b.src ? `<figure class="article__fig">${pic(b.src, { alt: b.alt || '', sizes: '(min-width:900px) 760px, 100vw', widths: [480, 800] })}</figure>` : '';
  if (b.t === 'a') return b.text ? `<p${L}><a href="${esc(b.href)}" rel="noopener">${esc(b.text)}</a></p>` : '';
  if (/^h[1-6]$/.test(b.t)) return b.text ? `<h2${L}>${esc(b.text)}</h2>` : '';
  if (b.t === 'li') return b.text ? `<p class="article__li"${L}>${esc(b.text)}</p>` : '';
  if (b.t === 'blockquote') return b.text ? `<blockquote${L}>${esc(b.text)}</blockquote>` : '';
  return b.text ? `<p${L}>${esc(b.text)}</p>` : '';
}

function article(lang, slug) {
  const frA = C.fr.articles[slug];
  const own = hasLang(lang, slug);
  const a = own ? C[lang].articles[slug] : frA;
  const fr = !own && lang !== 'fr';
  const alternates = Object.fromEntries(LANGS.map(l => [l, url(l, 'news', articleSlug(l, slug))]));
  const blocks = [...Object.values(a.body), ...(a.extra_body || [])];
  let heroAlt = a.hero?.alt || '';
  try { if (a.hero) heroAlt = altOf(lang, a.hero.src); } catch { /* keep site alt */ }
  const body = `<article class="article" data-theme="light">
  <header class="article__head">
    <p class="article__date"><time datetime="${frA.published}">${esc(a.date_label.replace(/^(Posted on|Publié le|Publicado el)\s*/, '') || frA.published)}</time></p>
    <h1${fr ? ' lang="fr"' : ''}>${esc(a.title)}</h1>
    ${fr ? `<p class="article__notice">${esc(ui(lang, 'wip.fr_only'))}</p>` : ''}
  </header>
  ${a.hero ? `<figure class="article__hero">${pic(a.hero.src, { alt: heroAlt || a.title, sizes: '(min-width:900px) 900px, 100vw', widths: [480, 800, 1200] })}</figure>` : ''}
  <div class="article__body">${blocks.map(b => renderBlock(b, fr)).join('\n')}</div>
  <p class="article__back"><a class="link-arrow" href="${url(lang, 'news')}">${icon.arrowLeft}${esc(ui(lang, 'wip.all_news'))}</a></p>
</article>`;
  return page({ lang, page: 'news', alternates, title: `${a.title} – AMASISA`, description: a.description || a.title, body });
}

export function renderAll(lang) {
  const out = [];
  for (const r of ROUTES) out.push([`${url(lang, r).slice(1)}index.html`, sectionPage(lang, r)]);
  out.push([`${url(lang, 'news').slice(1)}index.html`, newsIndex(lang)]);
  for (const slug of Object.keys(C.fr.articles)) out.push([`${url(lang, 'news', articleSlug(lang, slug)).slice(1)}index.html`, article(lang, slug)]);
  return out;
}
