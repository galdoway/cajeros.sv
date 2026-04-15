import { makeFeature, makeCollection, writeGeoJSON } from "./lib/schema"
import { normalizeBank } from "./lib/normalize"
import { findDepartment, isInElSalvador } from "./lib/departments"

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
]
const QUERY = `[out:json][timeout:60];area["ISO3166-1"="SV"]->.sv;(node["amenity"="atm"](area.sv);node["amenity"="bank"]["atm"="yes"](area.sv););out center;`
const OUTPUT = "scripts/.output/osm.geojson"

async function fetchOverpass(): Promise<any> {
  for (const endpoint of OVERPASS_ENDPOINTS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        console.log(`  trying ${endpoint} (attempt ${attempt + 1})`)
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: `data=${encodeURIComponent(QUERY)}`,
        })
        const text = await res.text()
        if (text.startsWith("{")) return JSON.parse(text)
        console.log(`  server busy, retrying in 10s...`)
        await new Promise((r) => setTimeout(r, 10_000))
      } catch (err) {
        console.log(`  ${err}, retrying in 10s...`)
        await new Promise((r) => setTimeout(r, 10_000))
      }
    }
  }
  throw new Error("All Overpass endpoints failed after retries")
}

async function main() {
  console.log("osm.seeder")

  const data = await fetchOverpass()
  const elements: any[] = data.elements

  console.log(`  ${elements.length} nodes from Overpass`)

  let skipped = 0
  let extinct = 0
  let orphans = 0
  const features = []

  for (const node of elements) {
    const lat = node.lat
    const lng = node.lon
    const tags = node.tags ?? {}

    if (!isInElSalvador(lat, lng)) {
      skipped++
      continue
    }

    // OSM tags are inconsistent — bank info can be in any of these fields
    const rawBank = tags.operator || tags.name || tags.brand || tags.network || tags.fee || ""
    const bank = normalizeBank(rawBank)

    if (bank === null) { extinct++; continue }
    if (!bank) { orphans++; continue }

    const types: string[] = ["withdrawal"]
    if (tags.cash_in === "yes") types.push("deposit")
    if (tags["currency:XBT"] === "yes" || tags["currency:XBT"] === "only") types.push("crypto")

    features.push(
      makeFeature(
        {
          bank,
          name: tags.name || bank,
          address: [tags["addr:street"], tags["addr:housenumber"], tags["addr:city"]].filter(Boolean).join(", ") || "",
          department: findDepartment(lat, lng) ?? "",
          type: types,
          network: tags.network ?? "",
          schedule: tags.opening_hours ?? "",
          accessible: tags.wheelchair === "yes",
          active: true,
          notes: tags["currency:XBT"] ? "Bitcoin ATM" : "",
          source: `osm:${node.id}`,
        },
        lng,
        lat,
      ),
    )
  }

  console.log(`  ${extinct} extinct, ${orphans} orphans, ${skipped} out-of-bounds`)
  console.log(`  ${features.length} valid features`)

  writeGeoJSON(OUTPUT, makeCollection(features))
}

main().catch(console.error)
