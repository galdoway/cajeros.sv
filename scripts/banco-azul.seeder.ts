import * as cheerio from "cheerio"
import { makeFeature, makeCollection, writeGeoJSON } from "./lib/schema"
import { findDepartment } from "./lib/departments"

const URL = "https://www.bancoazul.com/atm/"
const OUTPUT = "scripts/.output/banco-azul.geojson"

function extractCoords(href: string): [number, number] | null {
  const patterns = [
    /@(-?\d+\.?\d*),(-?\d+\.?\d*)/,
    /place\/(-?\d+\.?\d*),(-?\d+\.?\d*)/,
    /[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/,
    /destination=(-?\d+\.?\d*),(-?\d+\.?\d*)/,
    /dir\/.*\/(-?\d+\.?\d*),(-?\d+\.?\d*)/,
  ]

  for (const pattern of patterns) {
    const match = href.match(pattern)
    if (match) {
      const lat = parseFloat(match[1])
      const lng = parseFloat(match[2])
      if (lat > 13 && lat < 15 && lng < -87 && lng > -91) return [lat, lng]
    }
  }
  return null
}

async function main() {
  console.log("banco-azul.seeder")

  const res = await fetch(URL)
  const html = await res.text()
  const $ = cheerio.load(html)

  const features = []
  let noCoords = 0

  // Gridsome SSR — all ATM data is in the HTML, coords are in Google Maps hrefs
  $("a[href*='google.com/maps'], a[href*='goo.gl/maps']").each((_, el) => {
    const href = $(el).attr("href") ?? ""
    const coords = extractCoords(href)

    if (!coords) { noCoords++; return }

    const [lat, lng] = coords
    const $parent = $(el).parent().parent().parent()
    const texts = $parent.find("p, h3, h4, h5, span").map((_, t) => $(t).text().trim()).get()
    const name = texts[0] || "ATM Banco Azul"
    const address = texts.slice(1).join(", ") || ""

    features.push(
      makeFeature(
        {
          bank: "Banco Azul",
          name: name.startsWith("ATM") ? name : `ATM ${name}`,
          address,
          department: findDepartment(lat, lng) ?? "",
          type: ["withdrawal"],
          network: "",
          schedule: "",
          accessible: false,
          active: true,
          notes: "",
          source: `bancoazul:${lat.toFixed(4)},${lng.toFixed(4)}`,
        },
        lng,
        lat,
      ),
    )
  })

  console.log(`  ${features.length} ATMs with coords, ${noCoords} without`)

  writeGeoJSON(OUTPUT, makeCollection(features))
}

main().catch(console.error)
