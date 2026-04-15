import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { useMap, MapClusterLayer } from "@/components/ui/map"
import { ATMMarkerItem } from "@/components/atm-marker"
import { BANK_COLORS } from "@/lib/types"
import type { ATMFeature, ATMProperties } from "@/lib/types"
import type MapLibreGL from "maplibre-gl"

/**
 * Zoom level at which we switch from WebGL cluster layer to DOM markers.
 * Below this zoom: GPU-rendered clusters + colored dots (zero DOM markers).
 * At or above this zoom: DOM markers only for features in the current viewport.
 */
const CLUSTER_ZOOM_THRESHOLD = 13

/**
 * Maximum number of DOM markers to render at high zoom.
 * Safety cap to prevent performance issues in dense areas.
 */
const MAX_DOM_MARKERS = 80

/**
 * Debounce delay (ms) for viewport updates on map move/zoom.
 */
const MOVE_DEBOUNCE_MS = 150

/**
 * Build a MapLibre "match" expression that maps each bank name to its color.
 * Falls back to a neutral gray for unknown banks.
 */
function buildBankColorExpression(): MapLibreGL.ExpressionSpecification {
  const entries: (string)[] = []
  for (const [bank, color] of Object.entries(BANK_COLORS)) {
    entries.push(bank, color)
  }
  return ["match", ["get", "bank"], ...entries, "#64748b"] as unknown as MapLibreGL.ExpressionSpecification
}

const bankColorExpression = buildBankColorExpression()

interface ATMMapLayerProps {
  features: ATMFeature[]
  selectedATM: ATMFeature | null
  onSelect: (feature: ATMFeature) => void
}

export function ATMMapLayer({ features, selectedATM, onSelect }: ATMMapLayerProps) {
  const { map, isLoaded } = useMap()
  const [zoom, setZoom] = useState<number>(() => map?.getZoom() ?? 9)
  const [viewportFeatures, setViewportFeatures] = useState<ATMFeature[]>([])
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Build a GeoJSON FeatureCollection for the cluster layer
  const featureCollection = useMemo((): GeoJSON.FeatureCollection<GeoJSON.Point, ATMProperties> => ({
    type: "FeatureCollection",
    features,
  }), [features])

  // Compute which features are within the current viewport (for high-zoom DOM markers)
  const updateViewport = useCallback(() => {
    if (!map) return

    const currentZoom = map.getZoom()
    setZoom(currentZoom)

    if (currentZoom < CLUSTER_ZOOM_THRESHOLD) {
      // At low zoom we use the cluster layer, no DOM markers needed
      setViewportFeatures([])
      return
    }

    const bounds = map.getBounds()
    const visible: ATMFeature[] = []

    for (const feature of features) {
      if (visible.length >= MAX_DOM_MARKERS) break
      const [lng, lat] = feature.geometry.coordinates
      if (bounds.contains([lng, lat])) {
        visible.push(feature)
      }
    }

    setViewportFeatures(visible)
  }, [map, features])

  // Listen to map move/zoom events with debounce
  useEffect(() => {
    if (!isLoaded || !map) return

    // Initial computation
    updateViewport()

    const handleMove = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(updateViewport, MOVE_DEBOUNCE_MS)
    }

    map.on("moveend", handleMove)
    map.on("zoomend", handleMove)

    return () => {
      map.off("moveend", handleMove)
      map.off("zoomend", handleMove)
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [isLoaded, map, updateViewport])

  // Handle point click on the cluster layer (low zoom) -> select ATM
  // MapLibre serializes array properties (like `type`) to strings in queryRenderedFeatures,
  // so we look up the original feature by ID to get proper typed properties.
  const handlePointClick = useCallback(
    (feature: GeoJSON.Feature<GeoJSON.Point, ATMProperties>) => {
      const id = feature.properties?.id
      const original = id ? features.find((f) => f.properties.id === id) : undefined
      onSelect(original ?? feature as ATMFeature)
    },
    [onSelect, features],
  )

  const useClusterLayer = zoom < CLUSTER_ZOOM_THRESHOLD
  const useDOMMarkers = !useClusterLayer

  return (
    <>
      {/* WebGL cluster layer — always mounted but hidden at high zoom via clusterMaxZoom */}
      {useClusterLayer ? (
        <MapClusterLayer<ATMProperties>
          data={featureCollection}
          clusterMaxZoom={CLUSTER_ZOOM_THRESHOLD}
          clusterRadius={50}
          clusterColors={["rgba(255,255,255,0.15)", "rgba(255,255,255,0.22)", "rgba(255,255,255,0.30)"]}
          clusterThresholds={[15, 75]}
          pointColor={bankColorExpression}
          pointRadius={7}
          onPointClick={handlePointClick}
        />
      ) : null}

      {/* DOM markers — only rendered at high zoom, only for visible viewport */}
      {useDOMMarkers
        ? viewportFeatures.map((feature) => (
            <ATMMarkerItem
              key={feature.properties.id}
              feature={feature}
              selected={selectedATM?.properties.id === feature.properties.id}
              onSelect={onSelect}
            />
          ))
        : null}

      {/* If an ATM is selected at low zoom, render its marker for the ping animation */}
      {useClusterLayer && selectedATM ? (
        <ATMMarkerItem
          key={`selected-${selectedATM.properties.id}`}
          feature={selectedATM}
          selected
          onSelect={onSelect}
        />
      ) : null}
    </>
  )
}
