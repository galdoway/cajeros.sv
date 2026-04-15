import { useState, useEffect, useMemo } from "react"
import type { ATMCollection, ATMFeature } from "@/lib/types"
import type { GeoPosition } from "@/hooks/use-geolocation"
import { haversine } from "@/lib/geo"

export function useATMData() {
  const [data, setData] = useState<ATMCollection | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const base = window.location.pathname.replace(/\/$/, "")
    fetch(`${base}/data/atms.geojson`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((geojson: ATMCollection) => {
        setData(geojson)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  return { data, loading, error }
}

export interface ATMWithDistance {
  feature: ATMFeature
  distance: number | null
}

export function useFilteredATMs(
  data: ATMCollection | null,
  filters: { banks: Set<string>; search: string },
  userPosition: GeoPosition | null,
): ATMWithDistance[] {
  return useMemo(() => {
    if (!data) return []

    const items: ATMWithDistance[] = data.features
      .filter((feature: ATMFeature) => {
        const props = feature.properties

        if (filters.banks.size > 0 && !filters.banks.has(props.bank)) return false

        if (filters.search) {
          const q = filters.search.toLowerCase()
          const searchable = [props.name, props.bank, props.address, props.department, props.notes]
            .join(" ")
            .toLowerCase()
          if (!searchable.includes(q)) return false
        }

        return true
      })
      .map((feature) => {
        const [lng, lat] = feature.geometry.coordinates
        const distance = userPosition
          ? haversine(userPosition.latitude, userPosition.longitude, lat, lng)
          : null
        return { feature, distance }
      })

    items.sort((a, b) => {
      if (a.distance !== null && b.distance !== null) return a.distance - b.distance
      return a.feature.properties.name.localeCompare(b.feature.properties.name)
    })

    return items
  }, [data, filters.banks, filters.search, userPosition])
}
