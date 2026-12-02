"""Builds content/{fr,en,es}.json (identical keys) + content/inventario.md
from source/raw/pages.json (crawl of amasisa.com) and content/src/catalogo.src.json (PDF catalogue).
Texts are copied verbatim. Missing translations are left as "" and listed under _pending."""
import json, os, re, difflib, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.load(open(os.path.join(ROOT, 'source/raw/pages.json')))
CAT = json.load(open(os.path.join(ROOT, 'content/src/catalogo.src.json')))
UI = json.load(open(os.path.join(ROOT, 'content/src/ui.src.json')))
def strip_flags(n):
    if isinstance(n, dict): return {k: strip_flags(v) for k, v in n.items() if not k.startswith(('official', '_'))}
    return n
ASSETS = json.load(open(os.path.join(ROOT, 'source/raw/assets_map.json')))
LANGS = ['fr', 'en', 'es']
BASE = 'https://www.amasisa.com'

PAGES = collections.OrderedDict([
    ('home', '/fr/'), ('philosophy', '/fr/philosophie/'), ('knowhow', '/fr/savoir-faire/'), ('team', '/fr/equipe/'),
    ('peru', '/fr/perou/'), ('france', '/fr/france-metropolitaine/'), ('guiana', '/fr/guyane-francaise/'),
    ('value_chains', '/fr/creation-de-filieres/'), ('agro_services', '/fr/services-agroecologiques/'),
    ('innovation', '/fr/innovation/'), ('trade', '/fr/commerce/'), ('services_legacy', '/fr/services/'),
    ('almond', '/fr/amande/'), ('hazelnut', '/fr/noisette/'), ('cocoa', '/fr/cacao/'),
    ('news_index', '/fr/category/news/'), ('contact', '/fr/contact/'), ('legal', '/fr/mentions-legales/'),
    ('cookies', '/fr/cookies/'), ('partners', '/fr/partenaires/'), ('press', '/fr/revue-de-presse/'), ('jobs', '/fr/emploi/'),
])
SKIP_IMG = re.compile(r'sitepress-multilingual|/flags/')

def img_name(src):
    if not src: return None
    m = re.match(r'(.*?)(?:-\d+x\d+)?(\.\w+)$', src.split('?')[0])
    base = (m.group(1) + m.group(2)) if m else src
    a = ASSETS.get(base)
    return os.path.basename(a['file']) if a else os.path.basename(src)

def blocks_of(page):
    out = []
    for b in page['body']:
        t = b['t']
        if t in ('link', 'bgimg', 'iframe'): continue
        if t == 'img':
            if SKIP_IMG.search(b['src']): continue
            out.append({'t': 'img', 'src': img_name(b['src']), 'alt': b.get('alt', '')})
        elif t == 'form': out.append({'t': 'form', 'text': b['text']})
        else: out.append({'t': t, 'text': b['text']})
    return out

def links_of(page):
    return [{'href': b['href'], 'text': b['text']} for b in page['body'] if b['t'] == 'link'
            and not re.search(r'/wp-content/uploads/.*\.(jpe?g|png)$', b['href'])]

def blank(b):
    return {k: ('' if k in ('text', 'alt') else v) for k, v in b.items()}

def align(fr, other):
    """map FR block index -> other block index using type sequence alignment"""
    sm = difflib.SequenceMatcher(a=[b['t'] for b in fr], b=[b['t'] for b in other], autojunk=False)
    m = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): m[blk.a + k] = blk.b + k
    return m

out = {l: {'_meta': {'lang': l, 'generated_by': 'tools/build_content.py'}, 'pages': {}, 'articles': {}, 'catalog': {}, 'site': {}} for l in LANGS}
pending = {l: [] for l in LANGS}
inv = []

def page_for(fr_path, lang):
    fr = P.get(BASE + fr_path)
    if lang == 'fr': return fr
    alt = (fr.get('alts') or {}).get(lang)
    return P.get(alt) if alt else None

for pid, frp in PAGES.items():
    fr = P[BASE + frp]
    frb = blocks_of(fr)
    keys = [f"b{i+1:03d}_{b['t']}" for i, b in enumerate(frb)]
    inv.append((pid, frp, fr, frb, keys))
    for l in LANGS:
        pg = page_for(frp, l)
        node = {'source_url': (pg['_url'] if pg and '_url' in pg else None), 'title': '', 'description': '', 'blocks': {}, 'extra_blocks': []}
        if pg is None:
            node['source_url'] = None
            for k, b in zip(keys, frb):
                node['blocks'][k] = blank(b)
            pending[l].append(f'pages.{pid} (toda la página, solo existe en FR)')
        else:
            ob = blocks_of(pg); m = align(frb, ob) if l != 'fr' else {i: i for i in range(len(frb))}
            used = set(m.values())
            for i, (k, b) in enumerate(zip(keys, frb)):
                j = m.get(i)
                node['blocks'][k] = dict(ob[j]) if j is not None else blank(b)
                if j is None: pending[l].append(f'pages.{pid}.blocks.{k}')
            node['extra_blocks'] = [ob[j] for j in range(len(ob)) if j not in used]
            node['title'] = (pg['title'] or '').replace(' - Amasisa', '').replace('&#039;', "'")
            node['description'] = pg.get('description') or ''
            node['links'] = links_of(pg)
        out[l]['pages'][pid] = node

# set source_url
for l in LANGS:
    for pid, frp in PAGES.items():
        pg = page_for(frp, l)
        if pg:
            for u, x in P.items():
                if x is pg: out[l]['pages'][pid]['source_url'] = u

# ---------- articles ----------
arts = [(u, x) for u, x in P.items() if x['lang'] == 'fr-FR' and x.get('published')]
arts.sort(key=lambda ux: ux[1]['published'], reverse=True)
def article(x):
    body = []; title = ''; date = ''; hero = None
    for b in x['body']:
        if b['t'] == 'h2' and b['text'] in ('Recommended Posts', 'Articles recommandés', 'Publicaciones recomendadas'): break
        if b['t'] == 'h1' and not title: title = b['text']; continue
        if b['t'] == 'li' and b['text'].startswith(('Posted on', 'Publié', 'Publicado')): date = b['text']; continue
        if b['t'] == 'img' and not hero: hero = {'src': img_name(b['src']), 'alt': b.get('alt', '')}; continue
        if b['t'] in ('link', 'bgimg'):
            if b['t'] == 'link' and b['text'] and not b['href'].startswith(BASE + '/fr/20') and not re.search(r'\.(jpe?g|png)$', b['href']):
                body.append({'t': 'a', 'href': b['href'], 'text': b['text']})
            continue
        if b['t'] == 'img': body.append({'t': 'img', 'src': img_name(b['src']), 'alt': b.get('alt', '')}); continue
        if b.get('text'): body.append({'t': b['t'], 'text': b['text']})
    return {'title': title, 'date_label': date, 'hero': hero, 'body': body}
for u, x in arts:
    slug = u.rstrip('/').split('/')[-1]
    a_fr = article(x); keys = [f"b{i+1:03d}_{b['t']}" for i, b in enumerate(a_fr['body'])]
    for l in LANGS:
        pg = x if l == 'fr' else P.get((x.get('alts') or {}).get(l) or '')
        node = {'source_url': None, 'published': x['published'][:10], 'title': '', 'date_label': '', 'hero': a_fr['hero'], 'description': '', 'body': {}}
        if pg:
            a = article(pg); node.update({'title': a['title'], 'date_label': a['date_label'], 'description': pg.get('description') or ''})
            node['source_url'] = [k for k, v in P.items() if v is pg][0]
            m = align(a_fr['body'], a['body']) if l != 'fr' else {i: i for i in range(len(keys))}
            for i, k in enumerate(keys):
                j = m.get(i); node['body'][k] = a['body'][j] if j is not None else blank(a_fr['body'][i])
                if j is None: pending[l].append(f'articles.{slug}.body.{k}')
            used = set(m.values()); node['extra_body'] = [a['body'][j] for j in range(len(a['body'])) if j not in used]
            if node['hero'] is None and a['hero']: node['hero'] = a['hero']
            if a['hero']: node['hero'] = {'src': a['hero']['src'], 'alt': a['hero']['alt']}
        else:
            for i, k in enumerate(keys): node['body'][k] = blank(a_fr['body'][i])
            node['extra_body'] = []
            pending[l].append(f'articles.{slug} (artículo completo, solo existe en FR)')
        out[l]['articles'][slug] = node
    inv.append(('article:' + slug, u.replace(BASE, ''), x, a_fr['body'], keys))

# ---------- site chrome (header/footer) ----------
for l in LANGS:
    home = page_for('/fr/', l)
    out[l]['site']['footer_source'] = [b for b in home['footer'] if b['t'] != 'img' or not SKIP_IMG.search(b['src'])]
    out[l]['site']['nav_source'] = [b for b in home['header'] if b['t'] == 'link' and b['text']]
    out[l]['site']['social'] = {
        'facebook': 'https://www.facebook.com/Forest-Finance-France-109550594134753',
        'twitter': 'https://twitter.com/AMASISAbyFFF',
        'instagram': 'https://www.instagram.com/amasisafrance/',
        'linkedin': 'https://www.linkedin.com/company/54324384/'}

# ---------- catalogue ----------
def pick(node, l):
    if isinstance(node, dict):
        if set(node.keys()) >= {'es', 'fr', 'en'} and all(not isinstance(node[k], (dict, list)) for k in ('es', 'fr', 'en')):
            rest = {k: pick(v, l) for k, v in node.items() if k not in ('es', 'fr', 'en')}
            return node[l] if not rest else {'text': node[l], **rest}
        return {k: pick(v, l) for k, v in node.items()}
    if isinstance(node, list): return [pick(v, l) for v in node]
    return node
for l in LANGS: out[l]['catalog'] = pick({k: v for k, v in CAT.items() if not k.startswith('_')}, l)
for l in LANGS: out[l]['ui'] = pick(strip_flags(UI), l)

for l in LANGS:
    out[l]['_pending'] = pending[l]
    json.dump(out[l], open(os.path.join(ROOT, f'content/{l}.json'), 'w'), ensure_ascii=False, indent=1)

# key parity check
def keyset(o, pre=''):
    s = set()
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ('_pending', '_meta', 'extra_blocks', 'extra_body', 'links', 'footer_source', 'nav_source'): continue
            s.add(pre + k); s |= keyset(v, pre + k + '.')
    return s
ks = {l: keyset(out[l]) for l in LANGS}
diff = (ks['fr'] ^ ks['en']) | (ks['fr'] ^ ks['es'])
print('keys:', len(ks['fr']), 'parity diff:', len(diff), sorted(diff)[:10])
print({l: len(pending[l]) for l in LANGS})

# ---------- inventory ----------
L = []
w = L.append
w('# Inventario de contenido — AMASISA\n')
w('Generado por `tools/build_content.py`. Fuente: **web** = www.amasisa.com (rastreo del 2026-12-02); **catálogo** = `AMASISA Cartalogo_español.pdf` (p. = página).\n')
w('Leyenda de idiomas: ✓ = existe texto oficial · ✗ = no existe en la web actual (pendiente de traducción) · ＋ = traducción nueva (catálogo).\n')
for pid, path, x, blocks, keys in inv:
    has = {l: (pid.startswith('article:') and out[l]['articles'][pid[8:]]['source_url']) or (not pid.startswith('article:') and out[l]['pages'][pid]['source_url']) for l in LANGS}
    flags = ' '.join(f"{l.upper()} {'✓' if has[l] else '✗'}" for l in LANGS)
    w(f"\n## `{pid}` — {x['title'].replace(' - Amasisa','')}\n")
    w(f"Fuente: web · FR `{path}` · {flags}\n")
    if pid.startswith('article:') and x.get('published'): w(f"Publicado: {x['published'][:10]}\n")
    w('| clave | tipo | contenido (FR) |\n|---|---|---|')
    for k, b in zip(keys, blocks):
        if b['t'] == 'img': c = f"🖼 `img-web/{b['src']}` — alt: “{b.get('alt','')}”"
        elif b['t'] == 'a': c = f"🔗 {b['text']} → {b['href']}"
        else:
            t = b.get('text', ''); c = (t[:140] + '…') if len(t) > 140 else t
        w(f"| {k} | {b['t']} | {c.replace('|','/')} |")
w('\n## `catalog` — contenido del catálogo (cacao Perú)\n')
w('Fuente: catálogo PDF · ES ✓ (original) · FR ＋ · EN ＋\n')
def walk_cat(node, path):
    if isinstance(node, dict):
        if 'es' in node and not isinstance(node['es'], (dict, list)):
            t = node['es'] or '— (vacío en el catálogo)'
            w(f"| {path} | {(t[:140]+'…') if len(t)>140 else t} |");
            for k, v in node.items():
                if k not in ('es', 'fr', 'en', 'p', '_note'): walk_cat(v, f'{path}.{k}')
            return
        for k, v in node.items():
            if k in ('p', '_note', '_about'): continue
            walk_cat(v, f'{path}.{k}' if path else k)
    elif isinstance(node, list):
        for i, v in enumerate(node): walk_cat(v, f'{path}[{i}]')
    elif isinstance(node, str) and path.endswith(('img', 'name', 'hs', 'ruc', 'address', 'email', 'genetics', 'weight', 'percent')) or (isinstance(node, str) and '.phones' in path):
        w(f"| {path} | {'🖼 img-catalogo/' + node if path.endswith('img') else node} |")
w('| clave | contenido (ES original) |\n|---|---|')
walk_cat({k: v for k, v in CAT.items() if not k.startswith('_')}, '')
open(os.path.join(ROOT, 'content/inventario-detalle.md'), 'w').write('\n'.join(L) + '\n')
print('inventario-detalle.md lines', len(L))
