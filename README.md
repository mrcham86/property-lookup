# Property Ownership Lookup (V1)

A tool to look up property ownership records from county assessor databases.

## V1 Scope

- **Input**: Property address only (no owner name matching)
- **Output**: Status (`records_found`, `not_found`, `needs_review`) + candidates (APN, owner, address)
- **Coverage**: Boulder County, Colorado only (fixture-based)
- **Caching**: 24-hour TTL by normalized address hash

## Quick Start

```bash
# Install dependencies
npm install

# Initialize database
npx prisma db push

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## API

### POST /api/lookup

```json
{
  "property_address": "1234 Pearl St, Boulder, CO 80302"
}
```

Response:
```json
{
  "job_id": "uuid",
  "cached": false
}
```

### GET /api/lookup/:jobId

Returns job status and candidates.

## Docker

```bash
# Build image
docker build -t property-lookup .

# Run container
docker run -p 3000:3000 -v property-data:/app/data property-lookup
```

## Project Structure

```
src/
├── app/
│   ├── api/lookup/          # API routes
│   └── results/[jobId]/     # Results page
├── components/              # UI components
└── lib/
    ├── adapters/            # Data source adapters
    ├── engine/              # Job orchestration + caching
    ├── errors/              # Typed error codes
    ├── geocoder/            # Address → county resolution
    ├── normalization/       # Address normalization + hashing
    └── validation/          # Zod schemas
fixtures/                    # Test HTML fixtures
prisma/                      # Database schema
```

## Testing

```bash
npm test
```
