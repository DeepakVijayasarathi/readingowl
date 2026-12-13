import Link from 'next/link'
import map from '@/lib/worldmap.json'
import { LOCATIONS } from '@/lib/locations'

// Label placement per marker: [dx, dy, text-anchor]
const LABEL = { india: [0, 26, 'middle'], singapore: [12, 5, 'start'], australia: [0, 30, 'middle'], dubai: [-6, -16, 'middle'], usa: [0, 30, 'middle'], uk: [0, -16, 'middle'] }

// Server-rendered SVG: every country is a real link to its landing page (good for SEO and no-JS).
export default function WorldMap() {
  return (
    <div className="map-wrap">
      <svg className="map" viewBox="0 30 960 450" role="img" aria-label="World map showing the countries we teach in: India, Singapore, Australia, Dubai and UAE, USA and the United Kingdom">
        <path className="land" d={map.land} />
        {LOCATIONS.map(l => map.countries[l.slug] && (
          <Link key={l.slug} href={`/online-phonics-classes/${l.slug}`} aria-label={`Online phonics classes in ${l.name}`}>
            <path className="hl" d={map.countries[l.slug]}><title>{l.name}</title></path>
          </Link>
        ))}
        {LOCATIONS.map(l => {
          const [x, y] = map.markers[l.slug] || [0, 0]
          const [dx, dy, anchor] = LABEL[l.slug] || [0, 24, 'middle']
          return (
            <Link key={l.slug} href={`/online-phonics-classes/${l.slug}`} aria-label={`Online phonics classes in ${l.name}`}>
              <g className="mk" transform={`translate(${x} ${y})`}>
                <circle className="pulse" r="7" />
                <circle className="dot" r="6" />
                <circle className="dot-m" r="14" />
                <text x={dx} y={dy} textAnchor={anchor}>{l.name}</text>
              </g>
            </Link>
          )
        })}
      </svg>
    </div>
  )
}
