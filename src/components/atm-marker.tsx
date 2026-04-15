import {
  MapMarker,
  MarkerContent,
  MarkerPopup,
  MarkerTooltip,
} from "@/components/ui/map"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, Banknote, ArrowDownToLine, Bitcoin } from "lucide-react"
import type { ATMFeature } from "@/lib/types"
import { getBankColor } from "@/lib/types"

interface ATMMarkerProps {
  feature: ATMFeature
  selected: boolean
  onSelect: (feature: ATMFeature) => void
}

const typeIcons: Record<string, React.ReactNode> = {
  withdrawal: <Banknote className="size-2.5" />,
  deposit: <ArrowDownToLine className="size-2.5" />,
  crypto: <Bitcoin className="size-2.5" />,
}

export function ATMMarkerItem({ feature, selected, onSelect }: ATMMarkerProps) {
  const { properties: props } = feature
  const [lng, lat] = feature.geometry.coordinates
  const color = getBankColor(props.bank)
  const isCrypto = props.type.includes("crypto")

  return (
    <MapMarker longitude={lng} latitude={lat}>
      <MarkerContent>
        <div
          className="group relative flex items-center justify-center transition-transform duration-200 hover:scale-125 cursor-pointer"
          aria-label={`${props.name} - ${props.bank}`}
        >
          {selected ? (
            <span
              className="absolute size-8 rounded-full opacity-30 animate-ping"
              style={{ backgroundColor: color }}
            />
          ) : null}

          <span
            className="absolute size-6 rounded-full opacity-0 group-hover:opacity-20 transition-opacity blur-sm"
            style={{ backgroundColor: color }}
          />

          <span
            className="relative size-[18px] rounded-full border-[2.5px] border-white/90 shadow-[0_0_8px_rgba(0,0,0,0.5)] transition-shadow group-hover:shadow-[0_0_14px_rgba(0,0,0,0.6)]"
            style={{ backgroundColor: color }}
          >
            {isCrypto ? (
              <Bitcoin className="absolute inset-0 m-auto size-2 text-white" />
            ) : null}
          </span>
        </div>
      </MarkerContent>

      <MarkerTooltip>
        <div className="flex items-center gap-1.5">
          <span
            className="size-1.5 rounded-full shrink-0"
            style={{ backgroundColor: color }}
          />
          <span className="font-medium truncate">{props.name}</span>
        </div>
      </MarkerTooltip>

      <MarkerPopup className="p-0 w-72 bg-card/95 backdrop-blur-lg border-border" closeButton>
        <div className="p-3.5 space-y-3">
          <div className="flex items-start gap-2.5">
            <span
              className="mt-1 size-3 rounded-full shrink-0 shadow-[0_0_6px_var(--glow)]"
              style={{ backgroundColor: color, "--glow": `${color}80` } as React.CSSProperties}
            />
            <div className="min-w-0">
              <p className="font-semibold text-sm leading-tight text-foreground">
                {props.name}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {props.bank}
              </p>
            </div>
          </div>

          {props.address ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="size-3 shrink-0 text-muted-foreground/60" />
              <span className="truncate">{props.address}</span>
            </div>
          ) : null}

          {props.schedule ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="size-3 shrink-0 text-muted-foreground/60" />
              <span>{props.schedule}</span>
            </div>
          ) : null}

          {props.type.length > 0 ? (
            <div className="flex gap-1.5 flex-wrap">
              {props.type.map((t) => (
                <Badge
                  key={t}
                  variant="secondary"
                  className="text-[10px] gap-1 px-1.5 py-0.5 h-auto bg-secondary/50"
                >
                  {typeIcons[t]}
                  {t === "withdrawal" ? "Retiro" : t === "deposit" ? "Depósito" : t === "crypto" ? "Bitcoin" : t}
                </Badge>
              ))}
            </div>
          ) : null}

          <button
            onClick={() => onSelect(feature)}
            className="w-full text-xs font-medium text-primary hover:text-primary/80 hover:underline text-left pt-1 transition-colors"
          >
            Ver detalles y cómo llegar &rarr;
          </button>
        </div>
      </MarkerPopup>
    </MapMarker>
  )
}
