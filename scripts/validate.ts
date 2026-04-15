import { existsSync, readFileSync } from "fs"
import type { ATMCollection } from "./lib/schema"
import { isInElSalvador } from "./lib/departments"
import { haversine } from "./lib/geo"

const INPUT = "public/data/atms.geojson"

const KNOWN_BANKS = new Set([
  "Bancoagrícola", "BAC Credomatic", "Banco Cuscatlán", "Davivienda",
  "Banco Promérica", "Banco Atlántida", "Banco Azul", "Banco Industrial",
  "Banco Hipotecario", "Chivo", "Athena Bitcoin",
])

function main() {
  console.log("validate")

  if (!existsSync(INPUT)) {
    console.error(`  [ERR] ${INPUT} not found`)
    process.exit(1)
  }

  const raw = readFileSync(INPUT, "utf-8")
  const collection: ATMCollection = JSON.parse(raw)
  const { features } = collection

  console.log(`  ${features.length} features`)

  let errors = 0

  if (collection.type !== "FeatureCollection") {
    console.error("  [ERR] Not a FeatureCollection")
    errors++
  }

  let outOfBounds = 0
  for (const f of features) {
    const [lng, lat] = f.geometry.coordinates
    if (!isInElSalvador(lat, lng)) outOfBounds++
  }
  console.log(outOfBounds > 0 ? `  [WARN] ${outOfBounds} outside SV bounds` : "  [OK] All coords within SV")

  const unknownBanks = new Set<string>()
  for (const f of features) {
    if (!KNOWN_BANKS.has(f.properties.bank)) unknownBanks.add(f.properties.bank)
  }
  console.log(unknownBanks.size > 0 ? `  [WARN] Unknown banks: ${[...unknownBanks].join(", ")}` : "  [OK] All banks recognized")

  const ids = features.map((f) => f.properties.id)
  const uniqueIds = new Set(ids)
  if (uniqueIds.size !== ids.length) { console.error(`  [ERR] ${ids.length - uniqueIds.size} duplicate IDs`); errors++ }
  else console.log("  [OK] All IDs unique")

  // O(n^2) but fine for <5k features
  let closePairs = 0
  for (let i = 0; i < features.length; i++) {
    for (let j = i + 1; j < features.length; j++) {
      const [lngA, latA] = features[i].geometry.coordinates
      const [lngB, latB] = features[j].geometry.coordinates
      if (haversine(latA, lngA, latB, lngB) < 30) {
        closePairs++
        if (closePairs <= 5) {
          console.warn(`  [WARN] Close: ${features[i].properties.name} <-> ${features[j].properties.name}`)
        }
      }
    }
  }
  if (closePairs > 5) console.warn(`  [WARN] +${closePairs - 5} more`)
  if (closePairs === 0) console.log("  [OK] No close duplicates (<30m)")

  let missingAddress = 0, missingSchedule = 0, missingDepartment = 0
  for (const f of features) {
    if (!f.properties.address) missingAddress++
    if (!f.properties.schedule) missingSchedule++
    if (!f.properties.department) missingDepartment++
  }
  const pct = (n: number) => ((1 - n / features.length) * 100).toFixed(0)
  console.log(`\n  Completeness:`)
  console.log(`    address:    ${pct(missingAddress)}%`)
  console.log(`    schedule:   ${pct(missingSchedule)}%`)
  console.log(`    department: ${pct(missingDepartment)}%`)
  console.log(`\n  Size: ${(Buffer.byteLength(raw) / 1024).toFixed(0)} KB`)

  if (errors > 0) { console.error(`\n  [FAIL] ${errors} errors`); process.exit(1) }
  else console.log(`\n  [OK] VALID`)
}

main()
