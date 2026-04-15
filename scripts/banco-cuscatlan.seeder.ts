import { readFileSync } from "fs"
import { makeFeature, makeCollection, writeGeoJSON } from "./lib/schema"
import { findDepartment, isInElSalvador } from "./lib/departments"

// Data extracted from the Angular bundle (9754.*.js) at bancocuscatlan.com/contactanos/punto-de-servicios
// The chunk embeds all locations as static class properties with lat/lng coords.
// To refresh: download the latest chunk and re-run the extraction script.
const EXTRACTED_DATA = "scripts/.output/cusca-locations.json"
const OUTPUT = "scripts/.output/banco-cuscatlan.geojson"
const CHUNK_URL = "https://www.bancocuscatlan.com/9754.6dd02e9a045efbae.js"

interface CuscaLocation {
  id: number
  type: string
  name: string
  address: string
  phone1: string | null
  phone2: string | null
  lat: number
  lng: number
  schedule: string
  is247: boolean
}

async function extractFromBundle(): Promise<CuscaLocation[]> {
  console.log("  fetching Angular chunk...")
  const res = await fetch(CHUNK_URL)
  const js = await res.text()

  // The bundle has entries like: t.ATM1={id:2,type:a.ATM,name:"...",latitude:13.xxx,longitude:-89.xxx,...}
  // Extract all lat/lng pairs with surrounding context
  const entries: CuscaLocation[] = []

  // Match patterns: name:"...",... latitude:XX.XX,...longitude:-XX.XX
  const namePattern = /name:"([^"]+)"[^}]*?latitude:([0-9.-]+)[^}]*?longitude:([0-9.-]+)/g
  let match
  while ((match = namePattern.exec(js)) !== null) {
    const name = match[1].replace(/\\xe1/g, "á").replace(/\\xe9/g, "é").replace(/\\xed/g, "í").replace(/\\xf3/g, "ó").replace(/\\xfa/g, "ú").replace(/\\xf1/g, "ñ")
    const lat = parseFloat(match[2])
    const lng = parseFloat(match[3])
    if (lat !== 0 && lng !== 0) {
      entries.push({ id: entries.length, type: "ATM", name, address: "", phone1: null, phone2: null, lat, lng, schedule: "", is247: false })
    }
  }
  return entries
}

async function main() {
  console.log("banco-cuscatlan.seeder")

  let locations: CuscaLocation[]

  try {
    const raw = readFileSync(EXTRACTED_DATA, "utf-8")
    const data = JSON.parse(raw)
    locations = data.locations || data.entries || (Array.isArray(data) ? data : Object.values(data).find(Array.isArray))
    console.log(`  ${locations.length} locations from extracted JSON`)
  } catch {
    console.log("  [WARN] extracted JSON not found, parsing bundle directly...")
    locations = await extractFromBundle()
    console.log(`  ${locations.length} locations from bundle`)
  }

  let skipped = 0
  const features = []

  for (const loc of locations) {
    if (!loc.lat || !loc.lng || loc.lat === 0 || loc.lng === 0) { skipped++; continue }
    if (!isInElSalvador(loc.lat, loc.lng)) { skipped++; continue }

    const types: string[] = ["withdrawal"]
    const isATMPlus = loc.name.toLowerCase().includes("atm plus")
    if (isATMPlus || loc.type === "Agencia") types.push("deposit")

    features.push(
      makeFeature(
        {
          bank: "Banco Cuscatlán",
          name: loc.name,
          address: loc.address || "",
          department: findDepartment(loc.lat, loc.lng) ?? "",
          type: types,
          network: "",
          schedule: loc.is247 ? "24h" : (loc.schedule || ""),
          accessible: false,
          active: true,
          notes: loc.type !== "ATM" ? loc.type : "",
          source: `cuscatlan:${loc.id}`,
        },
        loc.lng,
        loc.lat,
      ),
    )
  }

  console.log(`  ${skipped} skipped (no coords or out of bounds)`)
  console.log(`  ${features.length} valid features`)

  writeGeoJSON(OUTPUT, makeCollection(features))
}

main().catch(console.error)
