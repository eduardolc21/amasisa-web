"""Extract ordered content blocks (headings, text, images, links) from crawled amasisa.com pages."""
import json, re, sys, os
from bs4 import BeautifulSoup, NavigableString
RAW = sys.argv[1]; OUT = sys.argv[2]
urlmap = json.load(open(os.path.join(RAW, 'urlmap.json')))
pages = {}
BLOCK = {'h1','h2','h3','h4','h5','h6','p','li','blockquote','figcaption','td','th','dt','dd','address'}
def clean(t): return re.sub(r'\s+', ' ', t.replace('\xa0',' ')).strip()
def best_src(img):
    src = img.get('data-src') or img.get('src') or ''
    ss = img.get('data-srcset') or img.get('srcset')
    if ss:
        cands = [c.strip().split(' ') for c in ss.split(',') if c.strip()]
        try: src = max(cands, key=lambda c: int(c[1].rstrip('w')) if len(c)>1 and c[1].endswith('w') else 0)[0]
        except Exception: pass
    return src
def gtext(el):
    for br in el.find_all('br'): br.replace_with(' ')
    return clean(el.get_text(''))

def walk(node, out):
    for el in node.children:
        if isinstance(el, NavigableString): continue
        name = el.name
        if name in ('script','style','noscript','svg','form','iframe'):
            if name=='iframe': out.append({'t':'iframe','src':el.get('src')})
            if name=='form': out.append({'t':'form','text':clean(el.get_text(' '))})
            continue
        if name == 'img':
            out.append({'t':'img','src':best_src(el),'alt':el.get('alt','')}); continue
        cls = ' '.join(el.get('class',[]))
        bg = re.search(r'background-image:\s*url\(([^)]+)\)', el.get('style','') or '')
        if bg: out.append({'t':'bgimg','src':bg.group(1).strip('\'"')})
        if name in BLOCK:
            txt = gtext(el)
            for img in el.find_all('img'): out.append({'t':'img','src':best_src(img),'alt':img.get('alt','')})
            if txt: out.append({'t':name,'text':txt})
            for a in el.find_all('a', href=True): out.append({'t':'link','href':a['href'],'text':clean(a.get_text(''))})
            continue
        if name == 'a' and el.get('href') and not el.find(BLOCK):
            txt = clean(el.get_text(' '))
            for img in el.find_all('img'): out.append({'t':'img','src':best_src(img),'alt':img.get('alt','')})
            if txt or el.find('img'): out.append({'t':'link','href':el['href'],'text':gtext(el)})
            continue
        if 'elementor-widget-text-editor' in cls or 'elementor-text-editor' in cls:
            # text editor may have bare text without <p>
            direct = clean(''.join(s for s in el.find_all(string=True, recursive=False)))
            if direct: out.append({'t':'p','text':direct})
        if name in ('span','div','strong','em','b','i') and not el.find(lambda x: x.name in BLOCK or x.name in ('div','img','a')):
            txt = clean(el.get_text(' '))
            if txt and name!='i': out.append({'t':'text','text':gtext(el),'cls':cls[:60]}); continue
        walk(el, out)
for u, v in urlmap.items():
    if 'file' not in v or v.get('status')!=200: continue
    final = v['final']
    if final in pages: continue
    soup = BeautifulSoup(open(os.path.join(RAW,'html',v['file']), encoding='utf8').read(), 'lxml')
    main = soup.find(attrs={'data-elementor-type': re.compile('wp-page|single|wp-post|archive|single-post')}) or soup.find('main') or soup.find(class_='jupiterx-main') or soup.body
    body=[]; walk(main, body)
    # posts: also capture post title/date/content if outside elementor
    art = soup.find('article')
    if art and not main.find('article') and art is not main:
        b2=[]; walk(art,b2); body = b2 + body
    foot = soup.find(attrs={'data-elementor-type':'footer'}); fb=[]
    if foot: walk(foot, fb)
    head = soup.find(attrs={'data-elementor-type':'header'}); hb=[]
    if head: walk(head, hb)
    meta = {m.get('property') or m.get('name'): m.get('content') for m in soup.find_all('meta') if (m.get('property') or m.get('name'))}
    pages[final] = {'lang': v.get('lang'), 'title': v.get('title'), 'alts': v.get('alts'), 'description': meta.get('description') or meta.get('og:description'),
        'published': meta.get('article:published_time'), 'og_image': meta.get('og:image'), 'body': body, 'footer': fb, 'header': hb}
json.dump(pages, open(OUT,'w'), ensure_ascii=False, indent=1)
print(len(pages), 'pages')
