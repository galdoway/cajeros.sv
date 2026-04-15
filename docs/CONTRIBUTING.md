# Contributing

## For everyone (no coding required)

### Add a missing ATM

1. Go to [Issues > New Issue](../../issues/new?template=add-atm.yml)
2. Select "Add ATM"
3. Fill in: bank name, location/address, and optionally drop a Google Maps pin link
4. A maintainer will verify and add it to the map

### Report a problem

1. Go to [Issues > New Issue](../../issues/new?template=report-problem.yml)
2. Select "Report Problem"
3. Describe the issue: ATM closed, moved, wrong bank, wrong hours, etc.

## For developers

### Setup

```bash
git clone https://github.com/your-org/cajeros.com.sv.git
cd cajeros.com.sv/web
pnpm install
pnpm dev
```

### Project structure

```
src/            # React app
scripts/        # Seed scripts (data extraction)
public/data/    # Generated GeoJSON (committed)
docs/           # Documentation
.github/        # Issue templates, CI/CD workflows
```

### Adding ATMs manually

Edit `public/data/atms.geojson` directly. Each ATM is a GeoJSON Feature:

```json
{
  "type": "Feature",
  "geometry": {
    "type": "Point",
    "coordinates": [-89.2182, 13.6929]
  },
  "properties": {
    "id": "atm-XXXX",
    "bank": "Bancoagricola",
    "name": "Bancoagricola Metrocentro",
    "address": "C.C. Metrocentro, San Salvador",
    "department": "San Salvador",
    "type": ["withdrawal", "deposit"],
    "network": "",
    "schedule": "24h",
    "accessible": false,
    "active": true,
    "notes": "",
    "source": "community",
    "added_at": "2026-04-15"
  }
}
```

### Adding a new bank seeder

1. Create `scripts/{bank-name}.seeder.ts`
2. Your seeder should:
   - Fetch data from the bank's public API/website
   - Transform entries using `makeFeature()` from `scripts/lib/schema.ts`
   - Normalize bank names using `scripts/lib/normalize.ts`
   - Assign departments using `findDepartment()` from `scripts/lib/departments.ts`
   - Write output to `scripts/.output/{bank-name}.geojson`
3. Add the script to `package.json` and `scripts/merge.ts` SOURCES array
4. Add it to `.github/workflows/seed.yml`
5. Open a PR

### Running the seed pipeline

```bash
pnpm seed:agricola   # run individual seeder
pnpm seed:merge      # merge all .output/*.geojson files
pnpm seed:validate   # check the result
pnpm seed            # run everything
```

### Code style

- TypeScript, no `any` unless interfacing with external APIs
- Functional components, hooks only
- No comments that state the obvious
- Tailwind for styling, shadcn/ui for components
