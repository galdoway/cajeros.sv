import * as cheerio from "cheerio"
import { makeFeature, makeCollection, writeGeoJSON } from "./lib/schema"
import { findDepartment } from "./lib/departments"

const URL = "https://www.promerica.com.sv/agencias-y-atms/atm/"
const OUTPUT = "scripts/.output/banco-promerica.geojson"
const NOMINATIM = "https://nominatim.openstreetmap.org/search"

async function geocode(address: string): Promise<[number, number] | null> {
  const query = `${address}, El Salvador`
  const url = `${NOMINATIM}?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=sv`

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "cajeros-sv-seeder/1.0 (https://github.com/cajeros-sv)" },
    })
    const data = await res.json()
    if (data.length > 0) {
      return [parseFloat(data[0].lat), parseFloat(data[0].lon)]
    }
  } catch {}
  return null
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function main() {
  console.log("banco-promerica.seeder")

  const res = await fetch(URL)
  const html = await res.text()
  const $ = cheerio.load(html)

  const locations: { name: string; address: string }[] = []

  $("h3, h4, h5, .title, strong").each((_, el) => {
    const name = $(el).text().trim()
    if (!name || name.length < 3) return

    const $parent = $(el).parent()
    const siblings = $parent.find("p, span, div").not($(el))
    const address = siblings.first().text().trim()

    if (name.toLowerCase().includes("agencia") || name.toLowerCase().includes("atm")) {
      locations.push({ name, address: address || name })
    }
  })

  const unique = [...new Map(locations.map((l) => [l.name, l])).values()]
  console.log(`  ${unique.length} locations parsed from HTML`)

  const features = []
  let geocoded = 0
  let failed = 0

  for (const loc of unique) {
    await sleep(1100) // Nominatim TOS: max 1 req/sec

    const coords = await geocode(loc.address || loc.name)
    if (!coords) {
      console.log(`  [MISS] ${loc.name}`)
      failed++
      continue
    }

    geocoded++
    const [lat, lng] = coords

    features.push(
      makeFeature(
        {
          bank: "Banco Promérica",
          name: loc.name,
          address: loc.address,
          department: findDepartment(lat, lng) ?? "",
          type: ["withdrawal"],
          network: "",
          schedule: "",
          accessible: false,
          active: true,
          notes: "",
          source: `promerica:${loc.name.toLowerCase().replace(/\s+/g, "-")}`,
        },
        lng,
        lat,
      ),
    )
  }

  console.log(`  ${geocoded} geocoded, ${failed} failed`)
  writeGeoJSON(OUTPUT, makeCollection(features))
}

main().catch(console.error)
