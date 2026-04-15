import { makeFeature, makeCollection, writeGeoJSON } from "./lib/schema"
import { findDepartment, isInElSalvador } from "./lib/departments"

const GRAPHQL_URL = "https://www.baccredomatic.com/graphql"
const OUTPUT = "scripts/.output/bac.geojson"

// Captured from DevTools — this is the exact query BAC's React app uses
const QUERY = `query officeBranches($langcode: String!, $tids: String!, $field_coordinates_proximity: String!) {
  officeBranchesQuery(
    contextualFilter: {langcode: $langcode, tid: $tids, field_coordinates_proximity: $field_coordinates_proximity}
  ) {
    results {
      ... on NodeOfficeBranch {
        entityLabel
        entityId
        fieldAddress
        fieldPrincipalPhone
        fieldCoordinates {
          lat
          lng
        }
        fieldOfficeBranchType {
          entity {
            entityLabel
          }
        }
        queryFieldServices {
          entities {
            entityLabel
          }
        }
        fieldSchedule {
          day
          starthours
          endhours
        }
      }
    }
  }
}`

interface BACBranch {
  entityLabel: string
  entityId: string
  fieldAddress: string | null
  fieldPrincipalPhone: string | null
  fieldCoordinates: { lat: number; lng: number } | null
  fieldOfficeBranchType: { entity: { entityLabel: string } } | null
  queryFieldServices: { entities: { entityLabel: string }[] } | null
  fieldSchedule: { day: number; starthours: number; endhours: number }[] | null
}

function buildSchedule(schedule: BACBranch["fieldSchedule"]): string {
  if (!schedule || schedule.length === 0) return ""

  const fmt = (n: number) => {
    const h = Math.floor(n / 100)
    const m = n % 100
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
  }

  // Group by weekday (1-5), saturday (6), sunday (0)
  const weekdays = schedule.filter((s) => s.day >= 1 && s.day <= 5)
  const saturday = schedule.find((s) => s.day === 6)
  const sunday = schedule.find((s) => s.day === 0)

  const parts: string[] = []

  if (weekdays.length > 0) {
    const wd = weekdays[0]
    if (wd.starthours === 0 && wd.endhours === 2359) {
      return "24h"
    }
    parts.push(`L-V ${fmt(wd.starthours)}-${fmt(wd.endhours)}`)
  }
  if (saturday && saturday.starthours !== saturday.endhours) {
    parts.push(`S ${fmt(saturday.starthours)}-${fmt(saturday.endhours)}`)
  }
  if (sunday && sunday.starthours !== sunday.endhours) {
    parts.push(`D ${fmt(sunday.starthours)}-${fmt(sunday.endhours)}`)
  }

  return parts.join(" | ")
}

function inferTypes(branch: BACBranch): string[] {
  const types: string[] = ["withdrawal"]
  const services = branch.queryFieldServices?.entities.map((e) => e.entityLabel.toLowerCase()) ?? []

  if (services.some((s) => s.includes("depósito") || s.includes("deposito"))) {
    types.push("deposit")
  }
  return types
}

async function main() {
  console.log("bac.seeder")

  // Fetch all branches in SV with a 500km radius from center — covers the entire country
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Referer": "https://www.baccredomatic.com/es-sv/ubicaciones",
    },
    body: JSON.stringify({
      operationName: "officeBranches",
      variables: {
        langcode: "es-sv",
        tids: "",
        field_coordinates_proximity: "13.7,-89.2<500km",
      },
      query: QUERY,
    }),
  })

  const data = await res.json()
  const branches: BACBranch[] = data?.data?.officeBranchesQuery?.results ?? []

  console.log(`  ${branches.length} branches from GraphQL`)

  let skipped = 0
  const features = []

  for (const branch of branches) {
    if (!branch.fieldCoordinates) { skipped++; continue }

    const { lat, lng } = branch.fieldCoordinates
    if (!isInElSalvador(lat, lng)) { skipped++; continue }

    const branchType = branch.fieldOfficeBranchType?.entity?.entityLabel ?? ""
    const address = branch.fieldAddress?.trim().replace(/\r?\n/g, ", ") ?? ""

    features.push(
      makeFeature(
        {
          bank: "BAC Credomatic",
          name: titleCase(branch.entityLabel),
          address,
          department: findDepartment(lat, lng) ?? "",
          type: inferTypes(branch),
          network: "",
          schedule: buildSchedule(branch.fieldSchedule),
          accessible: false,
          active: true,
          notes: branchType !== "ATM" ? branchType : "",
          source: `bac:${branch.entityId}`,
        },
        lng,
        lat,
      ),
    )
  }

  console.log(`  ${skipped} skipped (no coords or out of bounds)`)
  console.log(`  ${features.length} valid features`)

  writeGeoJSON(OUTPUT, makeCollection(features))
}

function titleCase(str: string): string {
  return str
    .toLowerCase()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

main().catch(console.error)
