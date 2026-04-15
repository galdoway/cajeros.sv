interface BBox {
  minLat: number
  maxLat: number
  minLng: number
  maxLng: number
}

// Rough bounding boxes — these overlap at borders, which is fine for our purposes.
// For exact department assignment you'd need actual polygon boundaries.
const DEPARTMENTS: Record<string, BBox> = {
  "Ahuachapán":    { minLat: 13.70, maxLat: 14.10, minLng: -90.13, maxLng: -89.65 },
  "Santa Ana":     { minLat: 13.75, maxLat: 14.45, minLng: -89.70, maxLng: -89.35 },
  "Sonsonate":     { minLat: 13.42, maxLat: 13.85, minLng: -89.85, maxLng: -89.45 },
  "Chalatenango":  { minLat: 13.85, maxLat: 14.42, minLng: -89.35, maxLng: -88.70 },
  "La Libertad":   { minLat: 13.45, maxLat: 13.78, minLng: -89.45, maxLng: -89.10 },
  "San Salvador":  { minLat: 13.60, maxLat: 13.82, minLng: -89.30, maxLng: -89.05 },
  "Cuscatlán":     { minLat: 13.62, maxLat: 13.93, minLng: -89.10, maxLng: -88.80 },
  "La Paz":        { minLat: 13.20, maxLat: 13.60, minLng: -89.15, maxLng: -88.75 },
  "Cabañas":       { minLat: 13.75, maxLat: 14.10, minLng: -88.95, maxLng: -88.50 },
  "San Vicente":   { minLat: 13.30, maxLat: 13.75, minLng: -88.90, maxLng: -88.45 },
  "Usulután":      { minLat: 13.10, maxLat: 13.60, minLng: -88.70, maxLng: -88.15 },
  "San Miguel":    { minLat: 13.20, maxLat: 13.85, minLng: -88.40, maxLng: -87.85 },
  "Morazán":       { minLat: 13.55, maxLat: 14.02, minLng: -88.25, maxLng: -87.70 },
  "La Unión":      { minLat: 13.15, maxLat: 13.95, minLng: -88.10, maxLng: -87.69 },
}

const SV_BOUNDS: BBox = { minLat: 13.15, maxLat: 14.45, minLng: -90.13, maxLng: -87.69 }

export function isInElSalvador(lat: number, lng: number): boolean {
  return lat >= SV_BOUNDS.minLat && lat <= SV_BOUNDS.maxLat && lng >= SV_BOUNDS.minLng && lng <= SV_BOUNDS.maxLng
}

export function isInDepartment(lat: number, lng: number, department: string): boolean {
  const bbox = DEPARTMENTS[department]
  if (!bbox) return false
  return lat >= bbox.minLat && lat <= bbox.maxLat && lng >= bbox.minLng && lng <= bbox.maxLng
}

export function findDepartment(lat: number, lng: number): string | null {
  for (const [name, bbox] of Object.entries(DEPARTMENTS)) {
    if (lat >= bbox.minLat && lat <= bbox.maxLat && lng >= bbox.minLng && lng <= bbox.maxLng) return name
  }
  return null
}

// Bancoagrícola API uses numeric IDs for departments
export const BA_DEPT_MAP: Record<string, string> = {
  "6": "Ahuachapán", "7": "Cabañas", "8": "Chalatenango", "9": "Cuscatlán",
  "10": "La Libertad", "11": "La Paz", "12": "La Unión", "13": "Morazán",
  "14": "San Miguel", "15": "San Salvador", "16": "San Vicente",
  "17": "Santa Ana", "18": "Sonsonate", "19": "Usulután",
}
