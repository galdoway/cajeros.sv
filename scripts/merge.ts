import { existsSync, readFileSync } from "fs"
import type { ATMCollection, ATMFeature } from "./lib/schema"
import { makeCollection, writeGeoJSON } from "./lib/schema"
import { haversine } from "./lib/geo"

// Order matters: first source wins in dedup (bank-direct data is better than OSM)
const SOURCES = [
  "scripts/.output/banco-agricola.geojson",
  "scripts/.output/bac.geojson",
  "scripts/.output/banco-cuscatlan.geojson",
  "scripts/.output/davivienda.geojson",
  "scripts/.output/banco-azul.geojson",
  "scripts/.output/banco-promerica.geojson",
  "scripts/.output/osm.geojson",
]
const OUTPUT = "public/data/atms.geojson"
const DEDUP_THRESHOLD_M = 50

function main() {
  console.log("merge")

  const allFeatures: ATMFeature[] = []

  for (const path of SOURCES) {
    if (!existsSync(path)) {
      console.log(`  [SKIP] ${path} not found`)
      continue
    }
    const raw = readFileSync(path, "utf-8")
    const collection: ATMCollection = JSON.parse(raw)
    console.log(`  ← ${path}: ${collection.features.length} features`)
    allFeatures.push(...collection.features)
  }

  console.log(`  ${allFeatures.length} total before dedup`)

  const kept: ATMFeature[] = []

  for (const feature of allFeatures) {
    const [lng, lat] = feature.geometry.coordinates
    const isDuplicate = kept.some((existing) => {
      const [eLng, eLat] = existing.geometry.coordinates
      return haversine(lat, lng, eLat, eLng) < DEDUP_THRESHOLD_M
    })
    if (!isDuplicate) kept.push(feature)
  }

  console.log(`  ${allFeatures.length - kept.length} duplicates removed`)

  kept.forEach((f, i) => {
    f.properties.id = `atm-${String(i + 1).padStart(4, "0")}`
  })

  kept.sort((a, b) => {
    const d = a.properties.department.localeCompare(b.properties.department)
    if (d !== 0) return d
    const bk = a.properties.bank.localeCompare(b.properties.bank)
    if (bk !== 0) return bk
    return a.properties.name.localeCompare(b.properties.name)
  })

  writeGeoJSON(OUTPUT, makeCollection(kept))

  const byBank: Record<string, number> = {}
  for (const f of kept) byBank[f.properties.bank] = (byBank[f.properties.bank] ?? 0) + 1
  console.log("\n  By bank:")
  Object.entries(byBank).sort(([, a], [, b]) => b - a).forEach(([bank, count]) => console.log(`    ${bank}: ${count}`))

  const byDept: Record<string, number> = {}
  for (const f of kept) byDept[f.properties.department || "(unknown)"] = (byDept[f.properties.department || "(unknown)"] ?? 0) + 1
  console.log("\n  By department:")
  Object.entries(byDept).sort(([, a], [, b]) => b - a).forEach(([dept, count]) => console.log(`    ${dept}: ${count}`))

  console.log(`\n  [OK] ${kept.length} ATMs → ${OUTPUT}`)
}

main()
