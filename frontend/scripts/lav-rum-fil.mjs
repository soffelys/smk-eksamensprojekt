// Laver SMK's rum om til en fil, som kortet kan tegne med L.geoJSON().
// Scriptet køres kun én gang (eller når OSM-dataene opdateres) – appen bruger det ikke selv.
//
//   Input:  scripts/smk-indoor-osm.json   (rå data fra OpenStreetMap, hentet via Overpass API)
//   Output: public/data/smk-rum.json      (GeoJSON med bygningen og alle rum, gange og vægge)
//
// Kør:  node scripts/lav-rum-fil.mjs

import { readFile, writeFile } from 'node:fs/promises'

const SMK_BUILDING_ID = 25451395 // SMK-bygningens id i OpenStreetMap

const osm = JSON.parse(await readFile(new URL('./smk-indoor-osm.json', import.meta.url), 'utf8'))

// OSM skriver etager som "2", "0-3" eller "2;3". Vi laver det om til en liste: [2], [0,1,2,3], [2,3]
function parseLevels(value) {
  const levels = []
  String(value || '').split(';').forEach(function (part) {
    const range = part.split('-')
    if (range.length === 2) {
      for (let l = Number(range[0]); l <= Number(range[1]); l++) levels.push(l)
    } else if (part !== '') {
      levels.push(Number(part))
    }
  })
  return levels
}

// OSM-punkter {lat, lon} -> GeoJSON-punkter [lon, lat]
function toCoords(geometry) {
  return (geometry || []).map(function (p) { return [p.lon, p.lat] })
}

function isClosed(coords) {
  const a = coords[0]
  const b = coords[coords.length - 1]
  return coords.length >= 4 && a[0] === b[0] && a[1] === b[1]
}

// Ligger punktet inde i bygningens omrids? (bruges til at smide nabobygninger væk)
function pointInRing(point, ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if ((yi > point[1]) !== (yj > point[1]) && point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi) {
      inside = !inside
    }
  }
  return inside
}

function centerOf(coords) {
  let x = 0
  let y = 0
  coords.forEach(function (c) { x += c[0]; y += c[1] })
  return [x / coords.length, y / coords.length]
}

// Hvilket ikon skal rummet have på kortet? Ud fra OSM's tags
function iconFor(tags) {
  if (tags.highway === 'elevator' || tags.room === 'elevator') return 'elevator'
  if (tags.room === 'stairs' || tags.stairs === 'yes') return 'stairs'
  if (tags.amenity === 'toilets') return 'toilet'
  if (tags.amenity === 'cafe') return 'cafe'
  if (tags.amenity === 'cloakroom') return 'cloakroom'
  if (tags.shop) return 'shop'
  return null
}

const buildingEl = osm.elements.find(function (e) { return e.type === 'way' && e.id === SMK_BUILDING_ID })
const buildingRing = toCoords(buildingEl.geometry)

const features = [
  {
    type: 'Feature',
    geometry: { type: 'Polygon', coordinates: [buildingRing] },
    properties: { id: 'building', kind: 'building', ref: null, name: 'SMK', icon: null, levels: [] },
  },
]

osm.elements.forEach(function (el) {
  if (!el.tags || !el.tags.indoor) return

  // Find formen: en lukket linje er et rum (polygon), ellers en streg (fx en væg)
  let coords
  if (el.type === 'way') {
    coords = toCoords(el.geometry)
  } else if (el.type === 'relation') {
    const outer = el.members.find(function (m) { return m.type === 'way' && m.role !== 'inner' })
    coords = outer ? toCoords(outer.geometry) : []
  }
  if (!coords || coords.length === 0) return
  if (!pointInRing(centerOf(coords), buildingRing)) return

  const geometry = isClosed(coords) && el.tags.indoor !== 'wall'
    ? { type: 'Polygon', coordinates: [coords] }
    : { type: 'LineString', coordinates: coords }

  features.push({
    type: 'Feature',
    geometry: geometry,
    properties: {
      id: el.type + '/' + el.id,
      kind: el.tags.indoor,                     // room, area, corridor, wall, level ...
      ref: el.tags.ref || null,                 // rumnummer, fx "211A"
      name: el.tags['name:da'] || el.tags.name || null,
      icon: iconFor(el.tags),                   // toilet, cafe, elevator ... eller null
      levels: parseLevels(el.tags.level),
    },
  })
})

// Sorter, så Leaflet tegner etagens omrids nederst, så gange, så rum – og vægge øverst.
// Ellers kan fx etagens omrids ligge oven på rummene, så man ikke kan klikke på dem.
const order = ['building', 'level', 'corridor', 'area', 'room', 'yes', 'wall']
features.sort(function (a, b) { return order.indexOf(a.properties.kind) - order.indexOf(b.properties.kind) })

await writeFile(
  new URL('../public/data/smk-rum.json', import.meta.url),
  JSON.stringify({ type: 'FeatureCollection', features: features }),
)
console.log('Gemt', features.length, 'elementer i public/data/smk-rum.json')
