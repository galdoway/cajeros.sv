import { makeFeature, makeCollection, writeGeoJSON } from "./lib/schema"
import { BA_DEPT_MAP, isInDepartment, findDepartment } from "./lib/departments"

const BASE = "https://www.bancoagricola.com/com/mapas"
const OUTPUT = "scripts/.output/banco-agricola.geojson"

interface BALugar {
  id_lugar: string
  id_tipo_lugar: string
  id_departamento: string
  nombre: string
  direccion: string
  x: string // NOTE: API swaps these — x is lat, y is lng
  y: string
  hora_lun_vie_inicio: string
  hora_lun_vie_fin: string
  hora_sab_inicio: string
  hora_sab_fin: string
  hora_dom_inicio: string
  hora_dom_fin: string
  cerrado_temporal: string
}

// API uses 00:00/00:00 for closed days, not midnight
function buildSchedule(lugar: BALugar): string {
  const parts: string[] = []
  const lvStart = lugar.hora_lun_vie_inicio
  const lvEnd = lugar.hora_lun_vie_fin

  if (lvStart === "00:00" && lvEnd === "23:59") return "24h"

  if (lvStart && lvEnd && lvStart !== "00:00" && lvEnd !== "00:00") {
    parts.push(`L-V ${lvStart}-${lvEnd}`)
  }

  const sStart = lugar.hora_sab_inicio
  const sEnd = lugar.hora_sab_fin
  if (sStart && sEnd && sStart !== "00:00" && sEnd !== "00:00") {
    parts.push(`S ${sStart}-${sEnd}`)
  }

  const dStart = lugar.hora_dom_inicio
  const dEnd = lugar.hora_dom_fin
  if (dStart && dEnd && dStart !== "00:00" && dEnd !== "00:00") {
    parts.push(`D ${dStart}-${dEnd}`)
  }

  return parts.join(" | ")
}

function titleCase(str: string): string {
  return str
    .toLowerCase()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

async function main() {
  console.log("banco-agricola.seeder")

  const deptRes = await fetch(`${BASE}/departamentos_get?lat=13.7&lng=-89.2`)
  const deptData = await deptRes.json()
  const departments: { id_departamento: string; nombre_departamento: string }[] = deptData.departamentos

  console.log(`  ${departments.length} departments found`)

  let total = 0
  let skippedCoords = 0
  let skippedClosed = 0
  const features = []

  for (const dept of departments) {
    const deptName = BA_DEPT_MAP[dept.id_departamento] ?? dept.nombre_departamento
    const url = `${BASE}/lugares_get?depto=${dept.id_departamento}&tipo_lugar[]=1&tipo_lugar[]=8&lat=13.7&lng=-89.2`
    const res = await fetch(url)
    const data = await res.json()
    const lugares: BALugar[] = data.lugares ?? []

    for (const lugar of lugares) {
      total++

      if (lugar.cerrado_temporal === "1") {
        skippedClosed++
        continue
      }

      const lat = parseFloat(lugar.x)
      const lng = parseFloat(lugar.y)

      if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) {
        skippedCoords++
        continue
      }

      // ~15-20% of entries have coords that don't match their department.
      // If coords fall outside SV entirely, skip. Otherwise use coords as truth.
      if (!isInDepartment(lat, lng, deptName)) {
        const actualDept = findDepartment(lat, lng)
        if (!actualDept) {
          skippedCoords++
          continue
        }
      }

      const department = findDepartment(lat, lng) ?? deptName
      const types = lugar.id_tipo_lugar === "8" ? ["withdrawal", "deposit"] : ["withdrawal"]

      features.push(
        makeFeature(
          {
            bank: "Bancoagrícola",
            name: titleCase(lugar.nombre),
            address: titleCase(lugar.direccion),
            department,
            type: types,
            network: "",
            schedule: buildSchedule(lugar),
            accessible: false,
            active: true,
            notes: lugar.id_tipo_lugar === "8" ? "Cajero Total+" : "",
            source: `bancoagricola:${lugar.id_lugar}`,
          },
          lng,
          lat,
        ),
      )
    }

    console.log(`  ${deptName}: ${lugares.length} raw`)
  }

  console.log(`  ${total} total raw, ${skippedCoords} bad coords, ${skippedClosed} temporarily closed`)
  console.log(`  ${features.length} valid features`)

  writeGeoJSON(OUTPUT, makeCollection(features))
}

main().catch(console.error)
