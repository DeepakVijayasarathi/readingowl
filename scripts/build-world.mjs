// Generates lib/worldall.json: SVG path per country keyed by ISO alpha-2. Run: node scripts/build-world.mjs
import fs from 'fs'
import { createRequire } from 'module'
import { feature } from 'topojson-client'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
const require = createRequire(import.meta.url)
const iso = require('i18n-iso-countries')
const topo = require('world-atlas/countries-110m.json')
const all = feature(topo, topo.objects.countries).features.filter(f => f.id !== '010')
const projection = geoNaturalEarth1().fitExtent([[8, 8], [952, 492]], { type: 'FeatureCollection', features: all })
const path = geoPath(projection).digits(1)
const paths = {}
for (const f of all) {
  const a2 = iso.numericToAlpha2(String(f.id).padStart(3, '0'))
  const d = path(f)
  if (a2 && d) paths[a2] = d
}
// Tiny countries missing from the 110m map (e.g. Singapore): place a dot at the centroid from the 10m data.
import { geoCentroid } from 'd3-geo'
const topo10 = require('world-atlas/countries-10m.json')
const dots = {}
for (const f of feature(topo10, topo10.objects.countries).features) {
  const a2 = iso.numericToAlpha2(String(f.id).padStart(3, '0'))
  if (a2 && !paths[a2]) { const [x, y] = projection(geoCentroid(f)); if (isFinite(x)) dots[a2] = [Math.round(x * 10) / 10, Math.round(y * 10) / 10] }
}
fs.writeFileSync('lib/worldall.json', JSON.stringify({ paths, dots }))
console.log(Object.keys(paths).length, 'paths,', Object.keys(dots).length, 'dots; SG dot:', dots.SG)
