// Homepage: the regeneration told as one scroll, from dark soil to light and chocolate.
import fs from 'node:fs';
import path from 'node:path';
import { C, ROOT, esc, ui, altOf, block, url, firstSentence, pic, preloadSet, absolute } from '../lib/core.js';
import { page, icon, butterfly, articleSlug } from '../lib/layout.js';

const MAP = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/generated/map.json'), 'utf8'));
const alt = (lang, name) => altOf(lang, name);
const MONTHS = {
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.']
};

/** Cycle step → official sentence that explains it (catalogue or Peru page). See conflictos.md B4. */
function cycleTexts(lang) {
  const cat = C[lang].catalog;
  const peru = C[lang].pages.peru.blocks;
  return {
    suelo: firstSentence(peru.b011_p.text),
    saf: firstSentence(cat.origin.paragraphs[5]),
    coproductos: cat.specs.beans.facts.biodiversity,
    postcosecha: cat.specs.beans.facts.process,
    trazabilidad: firstSentence(cat.specs.beans.quality_text),
    impacto: firstSentence(cat.origin.paragraphs[6])
  };
}

function hero(lang) {
  const h = k => esc(block(lang, 'home', k).text);
  return `<section class="hero" id="intro" data-chapter data-theme="deep" aria-labelledby="hero-title">
  <div class="hero__media" data-parallax="0.12">${pic('amasisa.jpg', { alt: alt(lang, 'amasisa.jpg'), sizes: '100vw', widths: [640, 960, 1280, 1600], eager: true, priority: true })}</div>
  <div class="hero__veil" aria-hidden="true"></div>
  <div class="hero__inner">
    <h1 class="hero__title" id="hero-title">
      <span class="hero__main"><span class="line"><span>${h('b001_h1')}</span></span> <span class="line"><span>${h('b002_h1')}</span></span></span>
      <span class="hero__sub"><span class="line"><span>${h('b003_h1')}</span></span> <span class="line"><span>${h('b004_h1')}</span></span> <span class="line"><span>${h('b005_h1')}</span></span></span>
    </h1>
    <p class="hero__lead">${esc(C[lang].catalog.cover.tagline)}</p>
    <div class="hero__actions">
      <a class="btn btn--cream" href="${url(lang, 'cacao')}">${esc(ui(lang, 'home.cta_chocolate'))}${icon.arrowRight}</a>
      <a class="link-arrow link-arrow--light" href="#cycle">${esc(ui(lang, 'home.cta_cycle'))}${icon.arrowDown}</a>
    </div>
  </div>
</section>`;
}

function philosophy(lang) {
  const phil = C[lang].pages.philosophy.blocks;
  return `<section class="philo" id="philosophy" data-chapter data-theme="deep" aria-labelledby="philo-title">
  <div class="philo__leaves" aria-hidden="true"></div>
  <div class="philo__text" data-reveal>
    <h2 class="philo__title" id="philo-title">${esc(block(lang, 'home', 'b006_h2').text)}</h2>
    <p class="philo__statement">${esc(block(lang, 'home', 'b007_text').text)}</p>
    <a class="link-arrow link-arrow--light" href="${url(lang, 'amasisa')}">${esc(ui(lang, 'home.more'))}${icon.arrowRight}</a>
  </div>
  <figure class="philo__plate" data-reveal="plate">
    <div class="philo__plate-frame" data-parallax="-0.06">${pic('Erythrina-fusca-amasisa.jpg', { alt: alt(lang, 'Erythrina-fusca-amasisa.jpg'), sizes: '(min-width: 1100px) 34vw, 80vw', widths: [480, 800, 1024] })}</div>
    <figcaption><em>${esc(ui(lang, 'home.philosophy_tree_caption'))}</em> ${esc(firstSentence(phil.b010_text.text))}</figcaption>
  </figure>
</section>`;
}

// Station positions on the catalogue illustration (1536 × 585), taken from the label positions on catalogue p. 2.
const STATIONS = [[1135, 91], [1416, 155], [1052, 194], [1034, 318], [591, 323], [393, 431]];
/** Smooth path through points (Catmull-Rom → cubic Bézier) */
function smooth(pts) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map(n => n.toFixed(0)).join(' ')} ${c2.map(n => n.toFixed(0)).join(' ')} ${p2.join(' ')}`;
  }
  return d;
}

function cycle(lang) {
  const cyc = C[lang].catalog.cycle;
  const texts = cycleTexts(lang);
  const n = cyc.steps.length;
  const nodes = cyc.steps.map((s, i) => `<g class="station" data-step-node="${i}" transform="translate(${STATIONS[i].join(' ')})"><circle class="station__halo" r="44"/><circle class="station__dot" r="27"/><text dy="0.36em">${String(i + 1).padStart(2, '0')}</text></g>`).join('');
  return `<section class="cycle" id="cycle" data-chapter data-theme="deep" aria-labelledby="cycle-title">
  <header class="cycle__head" data-reveal>
    <h2 class="cycle__title" id="cycle-title">${esc(cyc.title)}</h2>
  </header>
  <div class="cycle__body">
    <div class="cycle__stage">
      <figure class="cycle__plate">
        <div class="cycle__art">${pic('ciclo-saf-camino-fondo.png', { alt: alt(lang, 'ciclo-saf-camino-fondo.png'), sizes: '(min-width:1100px) 56vw, 100vw', widths: [640, 960, 1536] })}
          <svg class="cycle__svg" viewBox="0 0 1536 585" aria-hidden="true" focusable="false">
            <path class="cycle__track" d="${smooth(STATIONS)}"/>
            <path class="cycle__thread" d="${smooth(STATIONS)}" pathLength="1"/>
            ${nodes}
          </svg>
        </div>
        <p class="cycle__counter" aria-hidden="true"><span data-step-current>01</span><span class="cycle__counter-sep">/</span>${String(n).padStart(2, '0')}</p>
      </figure>
    </div>
    <ol class="cycle__steps">
      ${cyc.steps.map((s, i) => `<li class="cycle-step" data-step="${i}" id="cycle-${s.id}">
        <p class="cycle-step__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</p>
        <h3 class="cycle-step__title"><span class="visually-hidden">${esc(ui(lang, 'home.step'))} ${i + 1} ${esc(ui(lang, 'home.of'))} ${n}${lang === 'fr' ? ' : ' : ': '}</span>${esc(s.text)}</h3>
        <p class="cycle-step__text">${esc(texts[s.id])}</p>
      </li>`).join('')}
    </ol>
  </div>
</section>`;
}

function projects(lang) {
  const d = C[lang].pages;
  const items = [
    { id: 'peru', page: 'peru', h: 'b009_h3', p: 'b010_p', img: 'IMG_5111.jpg', pt: MAP.points.peru, accent: true },
    { id: 'guiana', page: 'guiana', h: 'b008_h3', p: 'b009_p', img: 'E7A7441.jpg', pt: MAP.points.guiana },
    { id: 'france', page: 'france', h: 'b008_h3', p: 'b009_text', img: 'Amandiers-Aix-En-Provence.jpg', pt: MAP.points.france }
  ].map(it => ({ ...it, name: C[lang].pages[it.page].title, title: d[it.page].blocks[it.h].text, text: firstSentence(d[it.page].blocks[it.p].text) }));
  const thread = `M${MAP.points.peru.join(' ')} Q ${(MAP.points.peru[0] + MAP.points.guiana[0]) / 2} ${MAP.points.guiana[1] + 60} ${MAP.points.guiana.join(' ')} Q ${(MAP.points.guiana[0] + MAP.points.france[0]) / 2 - 40} ${(MAP.points.guiana[1] + MAP.points.france[1]) / 2 - 140} ${MAP.points.france.join(' ')}`;
  return `<section class="projects" id="projects" data-chapter data-theme="mid" aria-labelledby="projects-title">
  <h2 class="projects__title" id="projects-title" data-reveal>${esc(ui(lang, 'home.projects_title'))}</h2>
  <div class="projects__map" data-map>
    <svg class="map" viewBox="0 0 ${MAP.W} ${MAP.H}" role="img" aria-label="${esc(ui(lang, 'home.projects_map_label'))}" focusable="false">
      <path class="map__grid" d="${MAP.graticule}"/>
      <path class="map__equator" d="M0 ${MAP.equator}H${MAP.W}"/>
      <path class="map__land" d="${MAP.d}"/>
      <path class="map__thread" d="${thread}" pathLength="1"/>
      ${items.map(it => `<g class="map__pin${it.accent ? ' map__pin--accent' : ''}" transform="translate(${it.pt.join(' ')})" data-pin="${it.id}"><circle class="map__pulse" r="18"/><circle class="map__dot" r="7"/></g>`).join('')}
    </svg>
    <div class="projects__tabs" role="tablist" aria-label="${esc(ui(lang, 'nav.projects'))}">
      ${items.map((it, i) => `<button type="button" role="tab" id="tab-${it.id}" aria-controls="panel-${it.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${it.id}" class="projects__tab projects__tab--${it.id}">${esc(it.name)}</button>`).join('')}
    </div>
    ${items.map((it, i) => `<article class="project-card project-card--${it.id}" role="tabpanel" id="panel-${it.id}" aria-labelledby="tab-${it.id}" data-panel="${it.id}"${i === 0 ? '' : ' hidden'}>
      <div class="project-card__img">${pic(it.img, { alt: altOf(lang, it.img), sizes: '(min-width:1100px) 28vw, 90vw', widths: [480, 800] })}</div>
      <div class="project-card__body">
        <h3>${esc(it.title)}</h3>
        <p>${esc(it.text)}</p>
        <a class="link-arrow link-arrow--light" href="${url(lang, 'projects')}#${it.id}">${esc(ui(lang, 'home.more'))}${icon.arrowRight}</a>
      </div>
    </article>`).join('')}
  </div>
</section>`;
}

function chocolates(lang) {
  const cat = C[lang].catalog;
  const groups = cat.ranges;
  const item = it => `<li class="shelf__item" data-group-item>
      <div class="shelf__img">${it.img ? pic(it.img, { alt: alt(lang, it.img), sizes: '(min-width:1100px) 22vw, 70vw', widths: [320, 480] }) : `<div class="shelf__noimg" aria-hidden="true">${butterfly()}</div>`}</div>
      <div class="shelf__label">
        <h4 class="shelf__name">${esc(it.name)}</h4>
        ${it.weight ? `<p class="shelf__weight">${esc(it.weight)}</p>` : ''}
        <p class="shelf__desc">${esc(it.text)}</p>
      </div>
    </li>`;
  return `<section class="choco" id="chocolate" data-chapter data-theme="light" aria-labelledby="choco-title">
  <div class="weave-band" aria-hidden="true"></div>
  <div class="choco__head">
    <h2 class="choco__title" id="choco-title" data-reveal>${esc(ui(lang, 'home.chocolate_title'))}</h2>
    <p class="choco__intro" data-reveal>${esc(cat.products_intro.text)}</p>
  </div>
  <div class="shelf" data-shelf>
    <div class="shelf__filters" role="group" aria-label="${esc(ui(lang, 'home.filter_label'))}">
      <button type="button" aria-pressed="true" data-filter="all">${esc(ui(lang, 'home.filter_all'))}</button>
      ${groups.map(g => `<button type="button" aria-pressed="false" data-filter="${g.id}">${esc(g.name)}${g.percent ? ` <span class="shelf__pct">${esc(g.percent)}</span>` : ''}</button>`).join('')}
    </div>
    <div class="shelf__nav">
      <button type="button" class="shelf__arrow" data-shelf-prev aria-label="${esc(ui(lang, 'home.prev'))}">${icon.arrowLeft}</button>
      <button type="button" class="shelf__arrow" data-shelf-next aria-label="${esc(ui(lang, 'home.next'))}">${icon.arrowRight}</button>
    </div>
    <div class="shelf__track" tabindex="0" role="region" aria-label="${esc(ui(lang, 'home.showcase_label'))}" data-shelf-track>
      ${groups.map(g => `<section class="shelf__group shelf__group--${g.id}" data-group="${g.id}" aria-labelledby="g-${g.id}">
        <header class="shelf__intro">
          ${g.percent ? `<p class="shelf__numeral" aria-hidden="true">${esc(g.percent.replace(/\s*%/, ''))}<span>%</span></p>` : `<p class="shelf__numeral shelf__numeral--word" aria-hidden="true">${butterfly('shelf__emblem')}</p>`}
          <h3 id="g-${g.id}">${esc(g.name)}</h3>
          ${g.text ? `<p>${esc(g.text)}</p>` : ''}
        </header>
        <ul class="shelf__items">${g.items.map(item).join('')}</ul>
      </section>`).join('')}
    </div>
  </div>
  <p class="choco__more"><a class="btn btn--deep" href="${url(lang, 'cacao')}">${esc(ui(lang, 'home.cta_chocolate'))}${icon.arrowRight}</a></p>
</section>`;
}

function awards(lang) {
  const cat = C[lang].catalog;
  const awarded = cat.varieties.items.filter(v => v.awards.length);
  const order = ['vista-alegre', 'bello-horizonte', 'alegria'];
  awarded.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const aw = cat.awards.items;
  return `<section class="awards" id="awards" data-chapter data-theme="light" aria-labelledby="awards-title">
  <h2 class="awards__title" id="awards-title" data-reveal>${esc(ui(lang, 'home.awards_title'))}</h2>
  <ol class="awards__list">
    ${awarded.map((v, i) => {
      const mine = aw.filter(a => a.variety === v.id);
      return `<li class="award award--${i + 1}" data-reveal>
        <div class="award__medals">${mine.map(a => a.img ? pic(a.img, { alt: alt(lang, a.img), sizes: '96px', widths: [104, 208] }) : `<span class="award__medal-text">${esc(a.text)}</span>`).join('')}</div>
        <h3 class="award__name">${esc(v.name)}</h3>
        <p class="award__gen">${esc(v.genetics)}</p>
        <ul class="award__prizes">${mine.map(a => `<li>${esc(a.text)}</li>`).join('')}</ul>
        <p class="award__note">${esc(firstSentence(v.text))}</p>
      </li>`;
    }).join('')}
  </ol>
</section>`;
}

function news(lang) {
  const arts = Object.entries(C[lang].articles).slice(0, 3);
  const ex = ['b024_text', 'b027_text', 'b030_text'];
  return `<section class="news" id="news" data-chapter data-theme="light" aria-labelledby="news-title">
  <h2 class="news__title" id="news-title" data-reveal>${esc(ui(lang, 'home.news_title'))}</h2>
  <ol class="news__list">
    ${arts.map(([slug, a], i) => {
      const [y, m, d] = a.published.split('-');
      const href = url(lang, 'news', articleSlug(lang, slug));
      return `<li class="news-item${i === 0 ? ' news-item--lead' : ''}" data-reveal>
        <p class="news-item__date"><time datetime="${a.published}"><span class="news-item__day">${+d}</span> <span class="news-item__my">${MONTHS[lang][+m - 1]} ${y}</span></time></p>
        <div class="news-item__body">
          <h3><a href="${href}">${esc(a.title)}</a></h3>
          <p>${esc(block(lang, 'home', ex[i]).text)}…</p>
        </div>
        ${i === 0 && a.hero ? `<div class="news-item__img">${pic(a.hero.src, { alt: alt(lang, a.hero.src), sizes: '(min-width:1100px) 40vw, 90vw', widths: [480, 800] })}</div>` : ''}
      </li>`;
    }).join('')}
  </ol>
  <p class="news__all"><a class="link-arrow" href="${url(lang, 'news')}">${esc(ui(lang, 'home.news_all'))}${icon.arrowRight}</a></p>
</section>`;
}

function sdg(lang) {
  const imgs = ['b031_img', 'b032_img', 'b033_img', 'b034_img', 'b035_img', 'b036_img', 'b037_img'].map(k => block(lang, 'home', k).src);
  const links = C[lang].pages.home.links.filter(x => x.href.includes('un.org')).map(x => x.href);
  const nums = ['3', '6', '8', '10', '12', '13', '15'];
  return `<section class="sdg" id="sdg" data-chapter data-theme="light" aria-labelledby="sdg-title">
  <div class="sdg__head" data-reveal>
    <h2 class="sdg__title" id="sdg-title">${esc(ui(lang, 'home.sdg_title'))}</h2>
    <p>${esc(ui(lang, 'home.sdg_intro'))}</p>
  </div>
  <ul class="sdg__row">
    ${nums.map((n, i) => `<li><a href="${links[i]}" rel="noopener" target="_blank">${pic(imgs[i], { alt: ui(lang, `sdg.${n}`), sizes: '(min-width:1100px) 11vw, 30vw', widths: [200, 400] })}</a></li>`).join('')}
  </ul>
</section>`;
}

export function chapters(lang) {
  return [
    { id: 'intro', label: 'AMASISA' },
    { id: 'philosophy', label: block(lang, 'home', 'b006_h2').text },
    { id: 'cycle', label: C[lang].catalog.cycle.title },
    { id: 'projects', label: ui(lang, 'nav.projects') },
    { id: 'chocolate', label: ui(lang, 'home.chocolate_title') },
    { id: 'awards', label: ui(lang, 'home.awards_title') },
    { id: 'news', label: ui(lang, 'home.news_title') },
    { id: 'sdg', label: ui(lang, 'home.sdg_title').replace(/ de l’ONU| de la ONU|UN /, '') }
  ];
}

export function render(lang) {
  const alternates = { fr: url('fr', 'home'), en: url('en', 'home'), es: url('es', 'home') };
  const cat = C[lang].catalog;
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Organization', name: 'AMASISA', url: absolute('/'), logo: absolute('/assets/brand/amasisa-logo.svg'),
      sameAs: Object.values(C[lang].site.social),
      address: [
        { '@type': 'PostalAddress', streetAddress: '37 Boulevard Aristide Briand', postalCode: '13100', addressLocality: 'Aix-en-Provence', addressCountry: 'FR' },
        { '@type': 'PostalAddress', streetAddress: 'Jiron Manuela Morey, 535', addressLocality: 'Tarapoto', addressRegion: 'San Martin', addressCountry: 'PE' }],
      contactPoint: [
        { '@type': 'ContactPoint', email: cat.contact.france.email, telephone: cat.contact.france.phones[0], areaServed: 'FR' },
        { '@type': 'ContactPoint', email: cat.contact.peru.email, telephone: cat.contact.peru.phones[0], areaServed: 'PE' }] },
    { '@context': 'https://schema.org', '@type': 'ItemList', name: ui(lang, 'home.chocolate_title'),
      itemListElement: cat.ranges.flatMap(g => g.items).map((it, i) => ({ '@type': 'ListItem', position: i + 1,
        item: { '@type': 'Product', name: it.name, description: it.text, brand: { '@type': 'Brand', name: 'AMASISA' }, ...(it.img ? { image: absolute(`/assets/img/${it.img.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-480.webp`) } : {}) } })) }
  ];
  const preload = `<link rel="preload" as="image" type="image/avif" imagesrcset="${preloadSet('amasisa.jpg', [640, 960, 1280, 1600])}" imagesizes="100vw" fetchpriority="high">`;
  const body = [hero(lang), philosophy(lang), cycle(lang), projects(lang), chocolates(lang), awards(lang), news(lang), sdg(lang)].join('\n');
  return page({ lang, page: 'home', alternates, title: ui(lang, 'meta.home_title'), description: ui(lang, 'meta.home_description'), schema, preload, chapters: chapters(lang), body });
}
