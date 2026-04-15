import { useState, useCallback, useMemo, useRef } from "react"
import { Map, MapControls } from "@/components/ui/map"
import type { MapRef } from "@/components/ui/map"
import { SearchBar } from "@/components/search-bar"
import { BankFilters } from "@/components/bank-filters"
import { ATMDrawer } from "@/components/atm-drawer"
import { ATMMarkerItem } from "@/components/atm-marker"
import { UserMarker } from "@/components/user-marker"
import { ATMList } from "@/components/atm-list"
import { LocationBanner } from "@/components/location-banner"
import { useATMData, useFilteredATMs } from "@/hooks/use-atm-data"
import { useGeolocation } from "@/hooks/use-geolocation"
import type { ATMFeature } from "@/lib/types"
import { haversine } from "@/lib/geo"
import { Badge } from "@/components/ui/badge"
import { Crosshair, MapPin } from "lucide-react"
import type { ATMWithDistance } from "@/hooks/use-atm-data"

const SV_CENTER: [number, number] = [-89.19, 13.69]
const SV_ZOOM = 9

export default function App() {
  const { data, loading } = useATMData()
  const { position: userPosition, loading: geoLoading, error: geoError, locate } = useGeolocation(true)
  const [search, setSearch] = useState("")
  const [selectedBanks, setSelectedBanks] = useState<Set<string>>(new Set())
  const [selectedATM, setSelectedATM] = useState<ATMFeature | null>(null)
  const mapRef = useRef<MapRef>(null)

  const filteredItems = useFilteredATMs(
    data,
    { banks: selectedBanks, search },
    userPosition,
  )

  const filteredFeatures = useMemo(
    () => filteredItems.map((item) => item.feature),
    [filteredItems],
  )

  const bankNames = useMemo(() => {
    if (!data) return []
    const banks = new Set<string>()
    for (const f of data.features) {
      banks.add(f.properties.bank)
    }
    const counts: Record<string, number> = {}
    for (const f of data.features) {
      counts[f.properties.bank] = (counts[f.properties.bank] ?? 0) + 1
    }
    return [...banks].sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0))
  }, [data])

  const handleSelectATM = useCallback((atm: ATMFeature) => {
    setSelectedATM(atm)
  }, [])

  const handleListSelect = useCallback(
    (atm: ATMFeature) => {
      setSelectedATM(atm)
      const [lng, lat] = atm.geometry.coordinates
      mapRef.current?.flyTo({ center: [lng, lat], zoom: 15, duration: 800 })
    },
    [],
  )

  const handleLocate = useCallback(() => {
    locate()
  }, [locate])

  const handleFindClosest = useCallback(() => {
    if (filteredItems.length === 0) return
    handleListSelect(filteredItems[0].feature)
  }, [filteredItems, handleListSelect])



  const handleBankSelect = useCallback(
    (banks: Set<string>) => {
      setSelectedBanks(banks)

      if (banks.size !== 1) return

      // Compute filtered items inline to avoid stale closure
      const bankName = [...banks][0]
      const matching = (data?.features ?? [])
        .filter((f) => f.properties.bank === bankName)
        .map((f) => {
          const [lng, lat] = f.geometry.coordinates
          const dist = userPosition
            ? haversine(userPosition.latitude, userPosition.longitude, lat, lng)
            : null
          return { feature: f, distance: dist }
        })
        .sort((a, b) => {
          if (a.distance !== null && b.distance !== null) return a.distance - b.distance
          return a.feature.properties.name.localeCompare(b.feature.properties.name)
        })

      if (matching.length === 0) return

      const nearest = matching[0].feature
      const [lng, lat] = nearest.geometry.coordinates
      mapRef.current?.flyTo({ center: [lng, lat], zoom: 14, duration: 1000 })
      setSelectedATM(nearest)
    },
    [data, userPosition],
  )

  const featureCount = filteredItems.length

  return (
    <div className="h-dvh w-full flex flex-col md:flex-row overflow-hidden">
      <div className="hidden md:flex md:w-[380px] md:shrink-0 md:flex-col md:border-r md:border-border/40 bg-background">
        <DesktopSidebar
          search={search}
          onSearchChange={setSearch}
          bankNames={bankNames}
          selectedBanks={selectedBanks}
          onBanksChange={handleBankSelect}
          items={filteredItems}
          selectedId={selectedATM?.properties.id ?? null}
          onSelect={handleListSelect}
          onFindClosest={handleFindClosest}
          featureCount={featureCount}
          hasLocation={userPosition !== null}
          geoError={geoError}
          geoLoading={geoLoading}
          onLocateRetry={locate}
        />
      </div>

      <div className="flex-1 relative min-h-0 h-[60dvh] md:h-full">
        <Map
          ref={mapRef}
          center={
            userPosition
              ? [userPosition.longitude, userPosition.latitude]
              : SV_CENTER
          }
          zoom={userPosition ? 13 : SV_ZOOM}
          minZoom={7}
          maxZoom={18}
          maxBounds={[
            [-91.5, 12.5],
            [-86.5, 15.0],
          ]}
          loading={loading}
          className="h-full w-full"
        >
          {filteredFeatures.map((feature) => (
            <ATMMarkerItem
              key={feature.properties.id}
              feature={feature}
              selected={selectedATM?.properties.id === feature.properties.id}
              onSelect={handleSelectATM}
            />
          ))}

          {userPosition ? (
            <UserMarker
              longitude={userPosition.longitude}
              latitude={userPosition.latitude}
            />
          ) : null}

          <MapControls
            position="bottom-right"
            showZoom
            showLocate
            onLocate={handleLocate}
            className="bottom-4 right-3"
          />
        </Map>

        <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none md:hidden">
          <div className="p-3 space-y-2 pointer-events-auto">
            <SearchBar value={search} onChange={setSearch} />
            <BankFilters
              banks={bankNames}
              selected={selectedBanks}
              onChange={handleBankSelect}
            />
          </div>
        </div>
      </div>

      <div className="h-[40dvh] md:hidden flex flex-col border-t border-border/40 bg-background">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/30 shrink-0">
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className="text-[10px] font-normal gap-1 px-2 py-0.5 h-auto bg-secondary/50"
            >
              <div className="size-1 rounded-full bg-primary animate-pulse" />
              {featureCount}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {selectedBanks.size > 0 || search ? "encontrados" : "cajeros"}
            </span>
          </div>

          {userPosition ? (
            <button
              onClick={handleFindClosest}
              className="flex items-center gap-1.5 text-[11px] font-medium text-primary hover:text-primary/80 transition-colors"
            >
              <Crosshair className="size-3" />
              Más cercano
            </button>
          ) : null}
        </div>

        <LocationBanner
          error={geoError}
          loading={geoLoading}
          hasPosition={userPosition !== null}
          onRetry={locate}
        />

        <ATMList
          items={filteredItems}
          selectedId={selectedATM?.properties.id ?? null}
          onSelect={handleListSelect}
        />
      </div>

      <ATMDrawer
        atm={selectedATM}
        open={selectedATM !== null}
        onClose={() => setSelectedATM(null)}
        userPosition={userPosition}
      />
    </div>
  )
}

function DesktopSidebar({
  search,
  onSearchChange,
  bankNames,
  selectedBanks,
  onBanksChange,
  items,
  selectedId,
  onSelect,
  onFindClosest,
  featureCount,
  hasLocation,
  geoError,
  geoLoading,
  onLocateRetry,
}: {
  search: string
  onSearchChange: (v: string) => void
  bankNames: string[]
  selectedBanks: Set<string>
  onBanksChange: (v: Set<string>) => void
  items: ATMWithDistance[]
  selectedId: string | null
  onSelect: (f: ATMFeature) => void
  onFindClosest: () => void
  featureCount: number
  hasLocation: boolean
  geoError: string | null
  geoLoading: boolean
  onLocateRetry: () => void
}) {
  return (
    <>
      <div className="p-4 border-b border-border/30 space-y-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <MapPin className="size-4 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-foreground leading-tight">
              Cajeros El Salvador
            </h1>
            <p className="text-[11px] text-muted-foreground">
              {featureCount} cajero{featureCount !== 1 ? "s" : ""}
              {selectedBanks.size > 0 || search ? " encontrados" : ""}
            </p>
          </div>
        </div>

        <SearchBar value={search} onChange={onSearchChange} />

        <BankFilters
          banks={bankNames}
          selected={selectedBanks}
          onChange={onBanksChange}
          wrap
        />
      </div>

      <LocationBanner
        error={geoError}
        loading={geoLoading}
        hasPosition={hasLocation}
        onRetry={onLocateRetry}
      />

      {hasLocation ? (
        <button
          onClick={onFindClosest}
          className="w-full flex items-center justify-center gap-2 text-xs font-medium text-primary hover:text-primary/80 transition-colors px-4 py-3 border-b border-border/30 shrink-0 hover:bg-accent/40"
        >
          <Crosshair className="size-3.5" />
          Ir al cajero más cercano
        </button>
      ) : null}

      <ATMList items={items} selectedId={selectedId} onSelect={onSelect} />
    </>
  )
}
