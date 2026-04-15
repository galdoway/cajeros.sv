import { useRef, useEffect, useCallback } from "react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { MapPin, Navigation2 } from "lucide-react"
import { formatDistance } from "@/lib/geo"
import { parseSchedule } from "@/lib/schedule"
import { getBankColor } from "@/lib/types"
import { cn } from "@/lib/utils"
import type { ATMWithDistance } from "@/hooks/use-atm-data"
import type { ATMFeature } from "@/lib/types"

const ROW_HEIGHT = 72

interface ATMListProps {
  items: ATMWithDistance[]
  selectedId: string | null
  onSelect: (feature: ATMFeature) => void
}

export function ATMList({ items, selectedId, onSelect }: ATMListProps) {
  const parentRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
  })

  const scrollToSelected = useCallback(() => {
    if (!selectedId) return
    const idx = items.findIndex((item) => item.feature.properties.id === selectedId)
    if (idx >= 0) {
      virtualizer.scrollToIndex(idx, { align: "center", behavior: "smooth" })
    }
  }, [selectedId, items, virtualizer])

  useEffect(() => {
    scrollToSelected()
  }, [scrollToSelected])

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <div className="size-12 rounded-full bg-secondary/50 flex items-center justify-center mb-3">
          <MapPin className="size-5 text-muted-foreground/50" />
        </div>
        <p className="text-sm font-medium text-foreground/80">
          No se encontraron cajeros
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Intentá con otros filtros o ampliá tu búsqueda
        </p>
      </div>
    )
  }

  return (
    <div ref={parentRef} className="overflow-y-auto h-full">
      <div
        className="relative w-full"
        style={{ height: `${virtualizer.getTotalSize()}px` }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const { feature, distance } = items[virtualItem.index]
          const props = feature.properties
          const color = getBankColor(props.bank)
          const schedule = parseSchedule(props.schedule)
          const isSelected = selectedId === props.id

          return (
            <button
              key={props.id}
              data-index={virtualItem.index}
              ref={virtualizer.measureElement}
              onClick={() => onSelect(feature)}
              className={cn(
                "absolute top-0 left-0 w-full text-left px-4 py-3 border-b border-border/40 transition-colors",
                "hover:bg-accent/40 active:bg-accent/60",
                isSelected && "bg-accent/50",
              )}
              style={{ transform: `translateY(${virtualItem.start}px)` }}
            >
              <div className="flex items-start gap-3">
                <span
                  className="mt-1.5 size-2.5 rounded-full shrink-0 shadow-[0_0_6px_var(--glow)]"
                  style={{ backgroundColor: color, "--glow": `${color}40` } as React.CSSProperties}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate leading-tight">
                        {props.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {props.bank}
                      </p>
                    </div>

                    {distance !== null ? (
                      <div className="shrink-0 flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Navigation2 className="size-2.5" />
                        <span className="font-medium tabular-nums">
                          {formatDistance(distance)}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2 mt-1.5">
                    {schedule.isOpen !== null ? (
                      <span
                        className={cn(
                          "shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded-full",
                          schedule.isOpen
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-red-500/15 text-red-400",
                        )}
                      >
                        {schedule.isOpen ? "Abierto" : "Cerrado"}
                      </span>
                    ) : null}
                    {props.address ? (
                      <p className="text-[11px] text-muted-foreground/70 truncate">
                        {props.address}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
