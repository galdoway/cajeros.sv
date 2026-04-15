import type { FeatureCollection, Feature, Point } from "geojson"
import { mkdirSync, writeFileSync } from "fs"
import { dirname } from "path"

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
  source: string
  added_at: string
}

export type ATMFeature = Feature<Point, ATMProperties>
export type ATMCollection = FeatureCollection<Point, ATMProperties>

export function makeFeature(props: Omit<ATMProperties, "id"> & { id?: string }, lng: number, lat: number): ATMFeature {
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates: [lng, lat] },
    properties: {
      id: props.id ?? "",
      bank: props.bank,
      name: props.name,
      address: props.address,
      department: props.department,
      type: props.type,
      network: props.network ?? "",
      schedule: props.schedule ?? "",
      accessible: props.accessible ?? false,
      active: props.active ?? true,
      notes: props.notes ?? "",
      source: props.source,
      added_at: new Date().toISOString().slice(0, 10),
    },
  }
}

export function makeCollection(features: ATMFeature[]): ATMCollection {
  return { type: "FeatureCollection", features }
}

export function writeGeoJSON(path: string, collection: ATMCollection): void {
  mkdirSync(dirname(path), { recursive: true })
  const json = JSON.stringify(collection)
  writeFileSync(path, json)
  console.log(`  → ${path} (${collection.features.length} features, ${(Buffer.byteLength(json) / 1024).toFixed(0)} KB)`)
}
