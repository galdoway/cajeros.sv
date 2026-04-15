# cajeros.com.sv

Mapa open source de todos los cajeros automaticos en El Salvador. Encuentra el mas cercano.

[Read in English](README.md)

## Por que

Encontrar cajeros en El Salvador es frustrante. Google Maps no esta actualizado, las apps de los bancos solo muestran sus propios cajeros, y los proyectos existentes son privativos. Los datos de infraestructura publica deberian ser abiertos.

Este proyecto es:
- **Open source** desde el dia uno
- **Colaborativo** — cualquiera puede agregar o corregir cajeros
- **Sin costo** — sin bases de datos, sin servidores, sin API keys
- **Basado en estandares** — GeoJSON (RFC 7946)

## Como funciona

```
Usuario abre la app
  -> Descarga GeoJSON cacheado (o usa cache local)
  -> Ve cajeros en el mapa con filtros
  -> Toca un chip de banco -> vuela al cajero mas cercano de ese banco
  -> Obtiene indicaciones via Google Maps, Waze o Apple Maps
```

No hay backend. No hay base de datos. GitHub ES la base de datos.

## Datos

1,175+ cajeros de 7 fuentes, actualizados cada 21 dias:

| Fuente | Metodo | Cajeros |
|--------|--------|:------:|
| Bancoagricola | API REST | 463 |
| BAC Credomatic | GraphQL | 802 |
| Banco Cuscatlan | Extraccion de bundle Angular | 466 |
| Davivienda | HTML estatico + URLs Google Maps | 28 |
| Banco Azul | Scraping HTML estatico | 96 |
| Banco Promerica | HTML + geocoding Nominatim | 21 |
| OpenStreetMap | Overpass API | 151 |

Despues de deduplicacion por proximidad (<50m): **1,175 cajeros unicos**.

## Stack

| Capa | Tecnologia |
|------|-----------|
| Frontend | React 19, Vite, TypeScript |
| Mapa | MapLibre GL (mapcn), CARTO Dark Matter |
| UI | shadcn/ui (Base UI), Tailwind CSS v4 |
| Datos | GeoJSON estatico |
| Lista | TanStack Virtual |
| PWA | vite-plugin-pwa |
| Hosting | GitHub Pages / Cloudflare Pages |

## Empezar

```bash
pnpm install
pnpm dev
```

### Seed de datos

```bash
pnpm seed            # todos los seeders + merge + validacion
pnpm seed:agricola   # Bancoagricola
pnpm seed:bac        # BAC Credomatic
pnpm seed:cuscatlan  # Banco Cuscatlan
pnpm seed:davivienda # Davivienda
pnpm seed:azul       # Banco Azul
pnpm seed:osm        # OpenStreetMap
pnpm seed:promerica  # Banco Promerica
pnpm seed:merge      # merge + deduplicacion
pnpm seed:validate   # validar GeoJSON
```

### Build

```bash
pnpm build
pnpm preview
```

## Contribuir

Ver [docs/contributing.md](docs/contributing.md) para detalles.

**Sin conocimiento tecnico** — abri un [Issue](../../issues/new/choose) para agregar un cajero o reportar un problema.

**Desarrolladores** — fork, edita `public/data/atms.geojson` o agrega un seeder en `scripts/`, abri un PR.

## Documentacion

- [Arquitectura](docs/architecture.md)
- [Fuentes de datos](docs/data-sources.md)
- [Contribuir](docs/contributing.md)

## Licencia

MIT — usalo, modificalo, hace lo que quieras. Los datos son de la comunidad.
