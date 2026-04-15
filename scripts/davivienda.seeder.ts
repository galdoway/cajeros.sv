import * as cheerio from "cheerio"
import { makeFeature, makeCollection, writeGeoJSON } from "./lib/schema"
import { findDepartment, isInElSalvador } from "./lib/departments"

// Static page hosted on a separate subdomain — no WAF, no SPA
const URL = "https://comunicacion.davivienda.com.sv/atm/"
const OUTPUT = "scripts/.output/davivienda.geojson"

// Google Maps URLs contain coords as !3d{lat}!4d{lng}
function extractCoordsFromMapsUrl(href: string): [number, number] | null {
  const match = href.match(/!3d(-?\d+\.?\d+)!4d(-?\d+\.?\d+)/)
  if (match) {
    const lat = parseFloat(match[1])
    const lng = parseFloat(match[2])
    if (lat > 13 && lat < 15 && lng < -87 && lng > -91) return [lat, lng]
  }

  const atMatch = href.match(/@(-?\d+\.?\d+),(-?\d+\.?\d+)/)
  if (atMatch) {
    const lat = parseFloat(atMatch[1])
    const lng = parseFloat(atMatch[2])
    if (lat > 13 && lat < 15 && lng < -87 && lng > -91) return [lat, lng]
  }

  return null
}

function parseSchedule(text: string): string {
  const parts: string[] = []

  const lvMatch = text.match(/Lunes\s+a\s+Viernes:\s*([\d:]+\s*[ap]\.?m\.?)\s*[–-]\s*([\d:]+\s*[ap]\.?m\.?)/i)
  if (lvMatch) {
    const start = normalizeTime(lvMatch[1])
    const end = normalizeTime(lvMatch[2])
    if (start && end && start !== "00:00" && end !== "00:00") parts.push(`L-V ${start}-${end}`)
    if (start === "00:00" && end === "00:00") return "24h"
  }

  const sabMatch = text.match(/S[áa]bado(?:\s+y\s+Domingo)?:\s*([\d:]+\s*[ap]\.?m\.?)\s*[–-]\s*([\d:]+\s*[ap]\.?m\.?)/i)
  if (sabMatch) {
    const start = normalizeTime(sabMatch[1])
    const end = normalizeTime(sabMatch[2])
    if (start && end && start !== "00:00" && end !== "00:00") parts.push(`S ${start}-${end}`)
  }

  return parts.join(" | ")
}

function normalizeTime(raw: string): string | null {
  const match = raw.trim().match(/(\d{1,2}):(\d{2})\s*([ap])\.?m\.?/i)
  if (!match) return null
  let h = parseInt(match[1], 10)
  const m = match[2]
  const ampm = match[3].toLowerCase()
  if (ampm === "p" && h !== 12) h += 12
  if (ampm === "a" && h === 12) h = 0
  return `${String(h).padStart(2, "0")}:${m}`
}

async function main() {
  console.log("davivienda.seeder")

  const res = await fetch(URL)
  const html = await res.text()
  const $ = cheerio.load(html)

  const features = []
  let noCoords = 0

  // Each location is a block with an h2/h3 name, schedule text, address, and a Google Maps link
  $("a[href*='google.com/maps']").each((_, el) => {
    const href = $(el).attr("href") ?? ""
    const coords = extractCoordsFromMapsUrl(href)

    if (!coords) { noCoords++; return }

    const [lat, lng] = coords

    // Walk up to find the parent container with name, schedule, address
    const $container = $(el).parent().parent()
    const text = $container.text()

    // The name is usually in an h2, h3, h4, or strong tag
    const name = $container.find("h2, h3, h4, strong").first().text().trim() || "Davivienda"

    // Address is typically the last paragraph before the link
    const paragraphs = $container.find("p").map((_, p) => $(p).text().trim()).get()
    const address = paragraphs[paragraphs.length - 1] || ""

    const schedule = parseSchedule(text)
    const type = name.toLowerCase().includes("agencia") ? "Agencia" : ""

    features.push(
      makeFeature(
        {
          bank: "Davivienda",
          name,
          address,
          department: findDepartment(lat, lng) ?? "",
          type: type === "Agencia" ? ["withdrawal", "deposit"] : ["withdrawal"],
          network: "",
          schedule,
          accessible: false,
          active: true,
          notes: type !== "Agencia" && type ? type : "",
          source: `davivienda:${lat.toFixed(4)},${lng.toFixed(4)}`,
        },
        lng,
        lat,
      ),
    )
  })

  console.log(`  ${features.length} locations with coords, ${noCoords} without`)

  writeGeoJSON(OUTPUT, makeCollection(features))
}

main().catch(console.error)
