# EchoVetEHR

EchoVetEHR is a veterinary EHR/PIMS project planned around stock OpenVPM, with a U.S. veterinary compliance baseline and state-configurable overlays.

## Current Contract

- Product/design source of truth: `PDD-EchoVetEHR-v0.2.md` (v0.1 kept for history)
- Target user: single-location companion-animal general practice, 1–5 doctors
- Rule set: `.devin/rules/`
- Prime boundary: **do not modify OpenVPM core**

## Architecture Posture

OpenVPM remains the open-source veterinary PIMS system of record. EchoVetEHR builds beside it through APIs, webhooks, hosting, monitoring, migration, compliance overlays, AI review workflows, templates, analytics, and support.

## Local Development

OpenVPM is kept as a stock checkout in `openvpm/`. EchoVet code lives outside it.

```bash
cd /Users/nathannguyen/Documents/Apps/EchoVetEHR/openvpm
docker compose -f docker/docker-compose.yml up -d postgres minio
pnpm install
pnpm db:push
pnpm db:seed
set -a; source .env; set +a; pnpm --filter @openpims/web dev -p 3002
```

In another terminal:

```bash
cd /Users/nathannguyen/Documents/Apps/EchoVetEHR
OPENVPM_BASE_URL=http://localhost:3002 ./scripts/create-openvpm-dev-api-key.mjs
cd frontend
npm install
npm run dev -- --port 3100
```

The current local OpenVPM middleware redirects `/api/v1/*` unless a NextAuth session cookie is present, so the bootstrap script writes `OPENVPM_SESSION_COOKIE` into `frontend/.env.local` as a dev-only workaround. Production must resolve this through an upstream OpenVPM middleware/API fix; it is not EchoVet's long-term auth model.

## Not A Human EHR

EchoVetEHR does not target ONC certification. Veterinary compliance is handled through a U.S. baseline plus state overlays for records, VCPR, telemedicine, prescribing, controlled substances, payments, and privacy.
