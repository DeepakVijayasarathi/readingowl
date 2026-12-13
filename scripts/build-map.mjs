// Generates lib/worldmap.json (SVG paths) from world-atlas. Run: node scripts/build-map.mjs
import fs from 'fs'
import { createRequire } from 'module'
import { feature } from 'topojson-client'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
const require = createRequire(import.meta.url)
const topo = require('world-atlas/countries-110m.json')

const all = feature(topo, topo.objects.countries).features.filter(f => f.id !== '010') // drop Antarctica
const projection = geoNaturalEarth1().fitExtent([[8, 8], [952, 492]], { type: 'FeatureCollection', features: all })
const path = geoPath(projection).digits(1)

const HIGHLIGHT = { india: '356', australia: '036', dubai: '784', usa: '840', uk: '826' }
const POINTS = { india: [78.9, 22], singapore: [103.8, 1.35], australia: [134, -25.5], dubai: [54.4, 24.4], usa: [-98, 39], uk: [-2, 54] }

const land = all.map(f => path(f)).filter(Boolean).join('')
const countries = {}
for (const [slug, id] of Object.entries(HIGHLIGHT)) {
  const f = all.find(x => x.id === id)
  if (f) countries[slug] = path(f)
}
const markers = Object.fromEntries(Object.entries(POINTS).map(([k, p]) => [k, projection(p).map(n => Math.round(n * 10) / 10)]))
fs.writeFileSync('lib/worldmap.json', JSON.stringify({ land, countries, markers }))
console.log('land bytes', land.length, 'highlighted', Object.keys(countries).join(','), markers)
