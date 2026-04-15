export interface ATMProperties {
  id: string
  bank: string
  name: string
  address: string
  department: string
  type: string[]
  network: string
  schedule: string
  accessible: boolean
  active: boolean
  notes: string
  added_by: string
  added_at: string
  verified_at: string
}

export interface ATMFeature extends GeoJSON.Feature<GeoJSON.Point, ATMProperties> {}

export interface ATMCollection extends GeoJSON.FeatureCollection<GeoJSON.Point, ATMProperties> {}

export const BANKS = [
  "Bancoagrícola",
  "BAC Credomatic",
  "Banco Cuscatlán",
  "Davivienda",
  "Banco Promérica",
  "Banco Atlántida",
  "Banco Azul",
  "Banco Industrial",
  "Banco Hipotecario",
  "Chivo",
  "Athena Bitcoin",
] as const

export type BankName = (typeof BANKS)[number]

export const BANK_COLORS: Record<string, string> = {
  "Bancoagrícola": "#1d4ed8",
  "BAC Credomatic": "#dc2626",
  "Banco Cuscatlán": "#16a34a",
  "Davivienda": "#b91c1c",
  "Chivo": "#f59e0b",
  "Athena Bitcoin": "#f59e0b",
  "Banco Promérica": "#7c3aed",
  "Banco Atlántida": "#0891b2",
  "Banco Azul": "#2563eb",
  "Banco Industrial": "#059669",
  "Banco Hipotecario": "#d97706",
}

export function getBankColor(bank: string): string {
  return BANK_COLORS[bank] ?? "#64748b"
}

export const DEPARTMENTS = [
  "San Salvador",
  "La Libertad",
  "Santa Ana",
  "San Miguel",
  "Sonsonate",
  "Usulután",
  "La Paz",
  "Ahuachapán",
  "La Unión",
  "Cuscatlán",
  "Chalatenango",
  "San Vicente",
  "Morazán",
  "Cabañas",
] as const
