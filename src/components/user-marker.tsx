import { MapMarker, MarkerContent, MarkerTooltip } from "@/components/ui/map"

interface UserMarkerProps {
  longitude: number
  latitude: number
}

export function UserMarker({ longitude, latitude }: UserMarkerProps) {
  return (
    <MapMarker longitude={longitude} latitude={latitude}>
      <MarkerContent className="z-50">
        <div className="relative flex items-center justify-center">
          <span className="absolute size-10 rounded-full bg-blue-500/15 animate-ping [animation-duration:2.5s]" />
          <span className="absolute size-7 rounded-full bg-blue-500/20 blur-sm" />
          <span className="absolute size-5 rounded-full border-[2px] border-blue-400/40" />
          <span className="relative size-3 rounded-full bg-blue-500 border-2 border-white shadow-[0_0_10px_rgba(59,130,246,0.6)]" />
        </div>
      </MarkerContent>

      <MarkerTooltip>Tu ubicación</MarkerTooltip>
    </MapMarker>
  )
}
