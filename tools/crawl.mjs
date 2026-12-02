// BFS crawler for amasisa.com — saves raw HTML + url map with hreflang alternates
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(path.join(OUT,'html'),{recursive:true});
const ROOT='https://www.amasisa.com';
const seeds=[ROOT+'/',ROOT+'/fr/',ROOT+'/es/'];
for (const f of ['post','page','category']) { try{ const x=fs.readFileSync(path.join(OUT,f+'-sitemap.xml'),'utf8'); for(const m of x.matchAll(/<loc>([^<]+)/g)) if(!m[1].includes('wp-content')) seeds.push(m[1]); }catch{} }
const skip=/wp-content|wp-json|xmlrpc|\/feed\/?$|\/comments\/|wp-login|\?replytocom|#|\.(jpg|jpeg|png|gif|svg|webp|pdf|zip|css|js)(\?|$)|\/author\/|\?s=|wp-admin|mailto:|tel:/i;
const norm=u=>{try{const x=new URL(u,ROOT); if(!/amasisa\.com$/.test(x.hostname)) return null; x.hash=''; x.hostname='www.amasisa.com'; x.protocol='https:'; let s=x.toString(); return s;}catch{return null}};
const seen=new Set(), queue=[...new Set(seeds.map(norm).filter(Boolean))], map={};
const fname=u=>u.replace(ROOT,'').replace(/[^a-z0-9]+/gi,'_').replace(/^_|_$/g,'')||'root';
while(queue.length && seen.size<500){
  const u=queue.shift(); if(seen.has(u)) continue; seen.add(u);
  let r; try{ r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (Macintosh) static-site-migration'},redirect:'follow'});}catch(e){map[u]={error:String(e)};continue;}
  const final=norm(r.url)||u; const ct=r.headers.get('content-type')||'';
  if(!ct.includes('html')){map[u]={status:r.status,ct};continue;}
  const html=await r.text(); const f=fname(final)+'.html';
  fs.writeFileSync(path.join(OUT,'html',f),html);
  const lang=(html.match(/<html[^>]*lang="([^"]+)"/)||[])[1];
  const alts={}; for(const m of html.matchAll(/<link[^>]+rel="alternate"[^>]*>/g)){const h=(m[0].match(/hreflang="([^"]+)"/)||[])[1],href=(m[0].match(/href="([^"]+)"/)||[])[1]; if(h&&href) alts[h]=href;}
  const title=(html.match(/<title>([^<]*)/)||[])[1];
  map[u]={status:r.status,final,file:f,lang,title,alts};
  if(final!==u) seen.add(final);
  for(const m of html.matchAll(/href="([^"]+)"/g)){ const n=norm(m[1].replace(/&amp;/g,'&')); if(n && !skip.test(n) && !seen.has(n)) queue.push(n);}
  for(const a of Object.values(alts)){const n=norm(a); if(n&&!seen.has(n)) queue.push(n);}
  process.stdout.write('.');
}
fs.writeFileSync(path.join(OUT,'urlmap.json'),JSON.stringify(map,null,1));
console.log('\npages',Object.keys(map).length);
