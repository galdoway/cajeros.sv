import { useState, useCallback, useEffect } from "react"

export interface GeoPosition {
  latitude: number
  longitude: number
}

export function useGeolocation(autoLocate = false) {
  const [position, setPosition] = useState<GeoPosition | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setError("Geolocalización no disponible")
      return
    }

    setLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        })
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }, [])

  useEffect(() => {
    if (autoLocate) locate()
  }, [autoLocate, locate])

  return { position, loading, error, locate }
}
