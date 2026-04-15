import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Clock, Navigation, Flag, Accessibility, Banknote, ArrowDownToLine, Bitcoin, Navigation2 } from "lucide-react"
import type { ATMFeature } from "@/lib/types"
import { getBankColor } from "@/lib/types"
import { parseSchedule } from "@/lib/schedule"
import { haversine, formatDistance } from "@/lib/geo"
import type { GeoPosition } from "@/hooks/use-geolocation"

interface ATMDrawerProps {
  atm: ATMFeature | null
  open: boolean
  onClose: () => void
  userPosition?: GeoPosition | null
}

export function ATMDrawer({ atm, open, onClose, userPosition }: ATMDrawerProps) {
  if (!atm) return null

  const props = atm.properties
  const [lng, lat] = atm.geometry.coordinates
  const bankColor = getBankColor(props.bank)
  const schedule = parseSchedule(props.schedule)

  const distance =
    userPosition ? haversine(userPosition.latitude, userPosition.longitude, lat, lng) : null

  const typeLabels: Record<string, { label: string; icon: React.ReactNode }> = {
    withdrawal: { label: "Retiro", icon: <Banknote className="size-3.5" /> },
    deposit: { label: "Depósito", icon: <ArrowDownToLine className="size-3.5" /> },
    crypto: { label: "Bitcoin", icon: <Bitcoin className="size-3.5" /> },
    balance: { label: "Consulta", icon: <Banknote className="size-3.5" /> },
  }

  const googleUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
  const wazeUrl = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`
  const appleUrl = `maps://maps.apple.com/?daddr=${lat},${lng}`
  const isIOS = typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent)

  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader className="text-left">
          <div className="flex items-start gap-3">
            <div
              className="mt-0.5 size-3.5 rounded-full shrink-0 shadow-[0_0_8px_var(--glow)]"
              style={{ backgroundColor: bankColor, "--glow": `${bankColor}60` } as React.CSSProperties}
            />
            <div className="min-w-0 flex-1">
              <DrawerTitle className="text-lg leading-tight">{props.name}</DrawerTitle>
              <DrawerDescription className="mt-1 text-sm flex items-center gap-2">
                <span>{props.bank}</span>
                {distance !== null ? (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Navigation2 className="size-3" />
                    {formatDistance(distance)}
                  </span>
                ) : null}
              </DrawerDescription>
            </div>
          </div>
        </DrawerHeader>

        <div className="px-4 pb-6 space-y-4 overflow-y-auto">
          <div className="flex items-center gap-2 flex-wrap">
            {schedule.isOpen !== null ? (
              <Badge
                variant="secondary"
                className={`gap-1.5 text-xs ${
                  schedule.isOpen
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
                    : "bg-red-500/15 text-red-400 border-red-500/20"
                }`}
              >
                <span className={`size-1.5 rounded-full ${schedule.isOpen ? "bg-emerald-400" : "bg-red-400"}`} />
                {schedule.label}
              </Badge>
            ) : props.schedule ? (
              <Badge variant="secondary" className="gap-1.5 text-xs bg-secondary/50">
                <Clock className="size-3" />
                {props.schedule}
              </Badge>
            ) : null}
            {props.accessible ? (
              <Badge variant="secondary" className="gap-1.5 text-xs bg-secondary/50">
                <Accessibility className="size-3" />
                Accesible
              </Badge>
            ) : null}
          </div>

          {props.address ? (
            <div className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <MapPin className="size-4 shrink-0 mt-0.5 text-muted-foreground/50" />
              <span>{props.address}</span>
            </div>
          ) : null}

          {props.type.length > 0 ? (
            <div>
              <p className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-widest mb-2">
                Servicios
              </p>
              <div className="flex gap-2 flex-wrap">
                {props.type.map((t) => {
                  const info = typeLabels[t]
                  if (!info) return null
                  return (
                    <Badge key={t} variant="outline" className="gap-1.5 text-xs border-border/60">
                      {info.icon}
                      {info.label}
                    </Badge>
                  )
                })}
              </div>
            </div>
          ) : null}

          {props.notes ? (
            <p className="text-sm text-muted-foreground bg-secondary/30 rounded-lg p-3 border border-border/40">
              {props.notes}
            </p>
          ) : null}

          <div>
            <p className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-widest mb-2">
              Cómo llegar
            </p>
            <div className="flex gap-2">
              <a href={googleUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                <Button variant="outline" className="w-full text-xs gap-2">
                  <Navigation className="size-3.5" />
                  Google Maps
                </Button>
              </a>
              <a href={wazeUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                <Button variant="outline" className="w-full text-xs gap-2">
                  <Navigation className="size-3.5" />
                  Waze
                </Button>
              </a>
              {isIOS ? (
                <a href={appleUrl} className="flex-1">
                  <Button variant="outline" className="w-full text-xs gap-2">
                    <Navigation className="size-3.5" />
                    Apple Maps
                  </Button>
                </a>
              ) : null}
            </div>
          </div>

          <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground gap-2">
            <Flag className="size-3.5" />
            Reportar un problema con este cajero
          </Button>

          <p className="text-[11px] text-muted-foreground/40 pt-1">
            {props.department} &middot; {props.id}
            {props.verified_at ? ` · Verificado ${props.verified_at}` : ""}
          </p>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
