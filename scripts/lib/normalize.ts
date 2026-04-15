// null = extinct bank, exclude from results
const BANK_ALIASES: Record<string, string | null> = {
  "Banco Agrícola": "Bancoagrícola",
  "Banco Agricola": "Bancoagrícola",
  "Banco Agícola": "Bancoagrícola",
  "bancoAgricolar": "Bancoagrícola",
  "BancoAgrícola": "Bancoagrícola",
  "Bancoagrícola": "Bancoagrícola",
  "Banco de América Central": "BAC Credomatic",
  "BAC": "BAC Credomatic",
  "BAC Credomatic": "BAC Credomatic",
  "Banco Cuscatlan": "Banco Cuscatlán",
  "Banco Cusatlan": "Banco Cuscatlán",
  "Banco Cuscatlán": "Banco Cuscatlán",
  "Davivienda": "Davivienda",
  "Banco Davivienda": "Davivienda",
  "Banco Promérica": "Banco Promérica",
  "Banco Promerica": "Banco Promérica",
  "Promerica": "Banco Promérica",
  "Banco Azul": "Banco Azul",
  "Banco Atlántida": "Banco Atlántida",
  "Banco Atlantida": "Banco Atlántida",
  "Banco Hipotecario": "Banco Hipotecario",
  "Banco Industrial": "Banco Industrial",
  "Chivo": "Chivo",
  "Chivo Wallet": "Chivo",
  "Athena Bitcoin": "Athena Bitcoin",
  "Athena": "Athena Bitcoin",
  "Banco Azteca": "Banco Azteca",
  "Tigo Money": "Tigo Money",
  "Caja de Crédito": "Caja de Crédito",
  // OSM junk data — typos, partial names, or fields used wrong
  "ATM Banco Agricola": "Bancoagrícola",
  "ATM Cajero Promerica": "Banco Promérica",
  "ATM Banco Azteca": "Banco Azteca",
  "Davivienda (Visa or MasterCard)": "Davivienda",
  "td sonia": null,
  "Vida": null,
  "CITY": null,
  // Extinct banks
  "Scotiabank": null,
  "Banque Scotia": null,
  "ATM Banco Scotiabank": null,
  "HSBC": null,
  "ATM HSBC": null,
  "Citibank": null,
}

export function normalizeBank(raw: string): string | null {
  if (!raw) return null

  const trimmed = raw.trim()
  if (trimmed in BANK_ALIASES) return BANK_ALIASES[trimmed]

  const lower = trimmed.toLowerCase()
  for (const [key, value] of Object.entries(BANK_ALIASES)) {
    if (key.toLowerCase() === lower) return value
  }

  return trimmed
}
