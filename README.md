# cajeros.com.sv

Open source map of every ATM in El Salvador. Find the nearest one.

[Leer en Espanol](README.es.md)

## Why

Finding ATMs in El Salvador is frustrating. Google Maps is outdated, bank apps only show their own ATMs, and existing projects are proprietary. Public infrastructure data should be open.

This project is:
- **Open source** from day one
- **Collaborative** — anyone can add or fix ATM data
- **Zero cost** — no databases, no servers, no API keys
- **Standards-based** — GeoJSON (RFC 7946)

## How it works

```
User opens the app
  -> Downloads cached GeoJSON (or uses local cache)
  -> Sees ATMs on the map with filters
  -> Taps a bank chip -> flies to the nearest ATM of that bank
  -> Gets directions via Google Maps, Waze, or Apple Maps
```

There is no backend. No database. GitHub IS the database.

## Data

1,175+ ATMs from 7 sources, updated every 21 days:

| Source | Method | ATMs |
|--------|--------|:----:|
| Bancoagricola | REST API | 463 |
| BAC Credomatic | GraphQL | 802 |
| Banco Cuscatlan | Angular bundle extraction | 466 |
| Davivienda | Static HTML + Google Maps URLs | 28 |
| Banco Azul | Static HTML scraping | 96 |
| Banco Promerica | HTML + Nominatim geocoding | 21 |
| OpenStreetMap | Overpass API | 151 |

After deduplication by proximity (<50m): **1,175 unique ATMs**.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, TypeScript |
| Map | MapLibre GL (mapcn), CARTO Dark Matter tiles |
| UI | shadcn/ui (Base UI), Tailwind CSS v4 |
| Data | Static GeoJSON |
| List | TanStack Virtual |
| PWA | vite-plugin-pwa |
| Hosting | GitHub Pages / Cloudflare Pages |

## Getting started

```bash
pnpm install
pnpm dev
```

### Seed ATM data

```bash
pnpm seed            # all seeders + merge + validate
pnpm seed:agricola   # Bancoagricola
pnpm seed:bac        # BAC Credomatic
pnpm seed:cuscatlan  # Banco Cuscatlan
pnpm seed:davivienda # Davivienda
pnpm seed:azul       # Banco Azul
pnpm seed:osm        # OpenStreetMap
pnpm seed:promerica  # Banco Promerica
pnpm seed:merge      # merge + deduplicate
pnpm seed:validate   # validate GeoJSON
```

### Build

```bash
pnpm build
pnpm preview
```

## Contributing

See [docs/contributing.md](docs/contributing.md) for details.

**No technical knowledge needed** — open an [Issue](../../issues/new/choose) to add an ATM or report a problem.

**Developers** — fork, edit `public/data/atms.geojson` or add a seeder in `scripts/`, open a PR.

## Documentation

- [Architecture](docs/architecture.md)
- [Data sources](docs/data-sources.md)
- [Contributing](docs/contributing.md)

## License

MIT
