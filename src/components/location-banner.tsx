import { useState } from "react"
import { MapPinOff, X, Settings, Navigation } from "lucide-react"
import { cn } from "@/lib/utils"

interface LocationBannerProps {
  error: string | null
  loading: boolean
  hasPosition: boolean
  onRetry: () => void
}

export function LocationBanner({ error, loading, hasPosition, onRetry }: LocationBannerProps) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed || loading || hasPosition) return null

  if (!error) {
    return (
      <button
        onClick={onRetry}
        className={cn(
          "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
          "bg-primary/5 hover:bg-primary/10 border-b border-border/30",
        )}
      >
        <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <Navigation className="size-4 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-foreground">
            Activá tu ubicación
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Para encontrar los cajeros más cercanos
          </p>
        </div>
      </button>
    )
  }

  const isBlocked = error.includes("denied") || error.includes("blocked") || error.includes("permission")

  return (
    <div className="flex items-start gap-3 px-4 py-3 bg-destructive/5 border-b border-destructive/10">
      <div className="size-8 rounded-full bg-destructive/10 flex items-center justify-center shrink-0 mt-0.5">
        <MapPinOff className="size-4 text-destructive" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-foreground">
          {isBlocked ? "Ubicación bloqueada" : "No se pudo obtener tu ubicación"}
        </p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {isBlocked
            ? "Hacé click en el ícono de candado junto a la URL y permití la ubicación"
            : "Verificá que tu GPS esté activado e intentá de nuevo"
          }
        </p>
        <button
          onClick={onRetry}
          className="text-[11px] font-medium text-primary hover:underline mt-1.5 flex items-center gap-1"
        >
          {isBlocked ? <Settings className="size-3" /> : <Navigation className="size-3" />}
          {isBlocked ? "Ya lo activé, intentar de nuevo" : "Intentar de nuevo"}
        </button>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 text-muted-foreground/50 hover:text-muted-foreground transition-colors mt-0.5"
        aria-label="Cerrar"
      >
        <X className="size-3.5" />
      </button>
    </div>
  )
}
