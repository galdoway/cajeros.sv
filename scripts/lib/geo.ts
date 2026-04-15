const R = 6_371_000

export function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export interface GeoFeature {
  lat: number
  lng: number
  source: string
  [key: string]: unknown
}

/**
 * Remove features that are within `thresholdMeters` of a higher-priority feature.
 * Features earlier in the array have higher priority (won't be removed).
 */
export function deduplicateByProximity<T extends GeoFeature>(
  features: T[],
  thresholdMeters = 50,
): T[] {
  const kept: T[] = []

  for (const feature of features) {
    const isDuplicate = kept.some(
      (existing) => haversine(existing.lat, existing.lng, feature.lat, feature.lng) < thresholdMeters,
    )
    if (!isDuplicate) kept.push(feature)
  }

  return kept
}
