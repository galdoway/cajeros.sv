# Data Sources

All ATM data is sourced from publicly accessible APIs and websites. No authentication, scraping protection bypassing, or terms of service violations are involved.

## Sources

### Bancoagricola (463 ATMs)

**Type:** Public REST API (no auth)
**Endpoint:** `https://www.bancoagricola.com/com/mapas/lugares_get`
**Method:** Iterate 14 departments, request `tipo_lugar[]=1` (ATM) and `tipo_lugar[]=8` (ATM Total+)
**Fields:** name, address, coordinates (x=lat, y=lng — swapped), structured schedule, temporary closure flag
**Issues:** ~15-20% of entries have coordinates that don't match their assigned department. The seeder validates coords against department bounding boxes and drops invalid ones.

### BAC Credomatic (802 locations)

**Type:** Public GraphQL (no auth)
**Endpoint:** `https://www.baccredomatic.com/graphql`
**Query:** `officeBranches` with `field_coordinates_proximity: "13.7,-89.2<500km"` (covers all of SV)
**Fields:** name, address, coordinates, branch type (ATM/Sucursal/RapiBAC), services, per-day schedule
**Notes:** Includes all branch types, not just ATMs. The seeder includes everything since users benefit from knowing where bank branches are too.

### Banco Cuscatlan (466 locations)

**Type:** Data embedded in Angular JS bundle
**Source:** Lazy-loaded chunk at `https://www.bancocuscatlan.com/9754.{hash}.js`
**Method:** Download the chunk, extract location entries with coordinates from static class properties
**Fields:** name, address, coordinates, type (ATM/Agencia/Mini Banco), schedule, phone
**Notes:** The chunk hash changes on deploys. The seeder tries the known hash first, falls back to regex extraction from the bundle.

### Davivienda (28 locations)

**Type:** Static HTML page
**URL:** `https://comunicacion.davivienda.com.sv/atm/`
**Method:** Parse HTML with cheerio, extract coordinates from Google Maps "Como llegar" URLs (`!3d{lat}!4d{lng}`)
**Fields:** name, address, schedule (parsed from text), coordinates
**Notes:** The main `davivienda.com.sv` site uses Imperva WAF which blocks automated requests. This subdomain (`comunicacion.`) has no protection.

### Banco Azul (96 ATMs)

**Type:** Static HTML page (Gridsome SSR)
**URL:** `https://www.bancoazul.com/atm/`
**Method:** Parse HTML with cheerio, extract coordinates from Google Maps href URLs
**Fields:** name, address, coordinates

### Banco Promerica (21 ATMs)

**Type:** Static HTML page + geocoding
**URL:** `https://www.promerica.com.sv/agencias-y-atms/atm/`
**Method:** Parse location names/addresses from HTML, geocode with Nominatim (1 req/sec rate limit)
**Fields:** name, address, coordinates (geocoded)
**Notes:** Slowest seeder (~25 seconds due to Nominatim rate limiting). Can fail if Nominatim is down.

### OpenStreetMap (151 valid ATMs from 183 nodes)

**Type:** Open data (ODbL license)
**Endpoint:** Overpass API (`overpass-api.de` with `kumi.systems` fallback)
**Query:** `node["amenity"="atm"]` and `node["amenity"="bank"]["atm"="yes"]` within El Salvador
**Fields:** coordinates, operator/name/brand (inconsistent), opening_hours, cash_in, wheelchair, currency:XBT
**Cleanup:** Bank name normalization (5+ spelling variants per bank), extinct bank exclusion (Scotiabank, HSBC, Citibank), orphan node exclusion

## Deduplication

The merge script processes sources in priority order. For each new feature, it checks if any already-kept feature is within 50 meters (Haversine distance). If so, it's considered a duplicate and dropped. The first source to "claim" a location wins.

Priority: Bancoagricola > BAC > Cuscatlan > Davivienda > Azul > Promerica > OSM.

This means bank-direct data is always preferred over community-mapped OSM data, since banks have authoritative coordinates and schedules.

## Attribution

- OpenStreetMap data is used under the [Open Database License (ODbL)](https://opendatacommons.org/licenses/odbl/). Copyright OpenStreetMap contributors.
- Nominatim geocoding is provided by OpenStreetMap. Usage follows the [Nominatim Usage Policy](https://operations.osmfoundation.org/policies/nominatim/).
- CARTO basemap tiles are used under the [CARTO Attribution Requirements](https://carto.com/attribution).
