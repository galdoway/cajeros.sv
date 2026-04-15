import { cn } from "@/lib/utils"
import { getBankColor } from "@/lib/types"

interface BankFiltersProps {
  banks: string[]
  selected: Set<string>
  onChange: (banks: Set<string>) => void
  /** Use wrapping grid layout (desktop sidebar) instead of horizontal scroll (mobile overlay) */
  wrap?: boolean
}

export function BankFilters({ banks, selected, onChange, wrap }: BankFiltersProps) {
  const handleClick = (bank: string) => {
    if (selected.size === 1 && selected.has(bank)) {
      // Tapping the already-active bank clears the filter
      onChange(new Set())
    } else {
      // Single-select: one tap = show only this bank
      onChange(new Set([bank]))
    }
  }

  const clearAll = () => onChange(new Set())

  const isFiltered = selected.size > 0

  return (
    <div
      className={cn(
        "flex gap-1.5",
        wrap
          ? "flex-wrap"
          : "overflow-x-auto scrollbar-none pb-1 -mb-1",
      )}
    >
      <button
        onClick={clearAll}
        className={cn(
          "shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
          "border shadow-md",
          !isFiltered
            ? "bg-primary text-primary-foreground border-primary/50"
            : "bg-card/70 backdrop-blur-md text-muted-foreground border-border hover:text-foreground hover:bg-card",
        )}
      >
        Todos
      </button>
      {banks.map((bank) => {
        const isActive = selected.has(bank)
        const color = getBankColor(bank)
        return (
          <button
            key={bank}
            onClick={() => handleClick(bank)}
            className={cn(
              "shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
              "border shadow-md flex items-center gap-1.5",
              isActive
                ? "text-white border-transparent"
                : "bg-card/70 backdrop-blur-md text-muted-foreground border-border hover:text-foreground hover:bg-card",
            )}
            style={isActive ? { backgroundColor: color, borderColor: color } : undefined}
          >
            <span
              className={cn("size-2 rounded-full shrink-0", isActive && "bg-white/40")}
              style={!isActive ? { backgroundColor: color } : undefined}
              aria-hidden
            />
            {shortBankName(bank)}
          </button>
        )
      })}
    </div>
  )
}

function shortBankName(bank: string): string {
  const map: Record<string, string> = {
    "Bancoagrícola": "Agrícola",
    "BAC Credomatic": "BAC",
    "Banco Cuscatlán": "Cuscatlán",
    "Davivienda": "Davivienda",
    "Banco Promérica": "Promérica",
    "Banco Atlántida": "Atlántida",
    "Banco Azul": "Azul",
    "Banco Industrial": "Industrial",
    "Banco Hipotecario": "Hipotecario",
    "Chivo": "Chivo",
    "Athena Bitcoin": "Athena",
  }
  return map[bank] ?? bank
}
