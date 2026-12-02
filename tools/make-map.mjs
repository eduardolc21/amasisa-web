// Generates an equirectangular SVG land path for the Atlantic window (Peru · France · French Guiana)
// Data: Natural Earth via world-atlas (land-50m), public domain.
import fs from 'node:fs';
import { feature } from 'topojson-client';
const topo = JSON.parse(fs.readFileSync(new URL('../node_modules/world-atlas/land-110m.json', import.meta.url)));
const land = feature(topo, topo.objects.land);
const W = 1000, LON0 = -128, LON1 = 22, LAT0 = 56, LAT1 = -22; // window
const H = Math.round(W * (LAT0 - LAT1) / (LON1 - LON0));
const x = lon => ((lon - LON0) / (LON1 - LON0)) * W, y = lat => ((LAT0 - lat) / (LAT0 - LAT1)) * H;
let d = '';
const rings = [];
for (const f of land.features) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) for (const ring of poly) rings.push(ring);
}
for (const ring of rings) {
  if (!ring.some(([lo, la]) => lo > LON0 - 5 && lo < LON1 + 5 && la < LAT0 + 5 && la > LAT1 - 5)) continue;
  let prev = null, seg = '';
  for (const [lo, la] of ring) {
    const px = Math.round(x(lo)), py = Math.round(y(la));
    if (prev && Math.abs(lo - prev) > 180) { seg += ` M${px} ${py}`; } else seg += (seg ? ` L${px} ${py}` : `M${px} ${py}`);
    prev = lo;
  }
  d += seg + 'Z';
}
const pts = { peru: [-76.75, -6.6], france: [3.0, 44.0], guiana: [-53.0, 4.2] };
const P = Object.fromEntries(Object.entries(pts).map(([k, [lo, la]]) => [k, [+x(lo).toFixed(1), +y(la).toFixed(1)]]));
// graticule every 15°
let g = '';
for (let lo = -90; lo <= 15; lo += 15) g += `M${x(lo).toFixed(1)} 0V${H}`;
for (let la = -15; la <= 45; la += 15) g += `M0 ${y(la).toFixed(1)}H${W}`;
fs.writeFileSync(new URL('../src/generated/map.json', import.meta.url), JSON.stringify({ W, H, d, graticule: g, points: P, equator: y(0).toFixed(1) }));
console.log('map', W, H, d.length, P);
