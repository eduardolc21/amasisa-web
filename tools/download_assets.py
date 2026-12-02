import re, os, sys, urllib.request, json, collections
lst=[l.strip() for l in open('source/raw/all_upload_urls.txt') if l.strip()]
lst+=['https://www.amasisa.com/wp-content/uploads/AmasisaLogoWhiteUpdate.png','https://www.amasisa.com/wp-content/uploads/AmasisaLogoWhiteUpdate.svg']
groups=collections.defaultdict(list)
for u in lst:
    if '/elementor/thumbs/' in u: continue
    m=re.match(r'(.*?)(?:-(\d+)x(\d+))?(\.\w+)$',u)
    base=m.group(1)+m.group(4); size=int(m.group(2) or 10**9)*1
    groups[base].append((size,u))
os.makedirs('source/img-web',exist_ok=True); os.makedirs('source/docs-web',exist_ok=True)
res={}
for base,c in sorted(groups.items()):
    tried=[base]+[u for s,u in sorted(c,reverse=True) if u!=base]
    for u in tried:
        dest_dir='source/docs-web' if u.endswith('.pdf') else 'source/img-web'
        name=os.path.basename(u)
        try:
            req=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
            data=urllib.request.urlopen(req,timeout=60).read()
            open(os.path.join(dest_dir,name),'wb').write(data); res[base]={'url':u,'file':os.path.join(dest_dir,name),'bytes':len(data)}; break
        except Exception as e: res.setdefault('_errors',[]).append([u,str(e)])
json.dump(res,open('source/raw/assets_map.json','w'),indent=1)
print(len(res),'ok; errors', len(res.get('_errors',[])))
