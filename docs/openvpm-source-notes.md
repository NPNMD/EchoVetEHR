# OpenVPM Source Notes

**Repository:** https://github.com/evangauer/openvpm.git  
**Checked out branch:** `main`  
**Checked out commit:** `1bc5c33fec23a616bad571a2a3ef3f5b291a422f`  
**License file:** `openvpm/LICENSE`  
**License:** GNU Affero General Public License v3.0  
**Runtime noted from README:** Node.js 20+, pnpm 9+, Docker for PostgreSQL and MinIO.

## EchoVetEHR Boundary

OpenVPM is a stock upstream checkout in `openvpm/`. EchoVetEHR must not implement proprietary behavior by editing OpenVPM core files.

Allowed EchoVetEHR paths:

- call OpenVPM APIs
- consume OpenVPM webhooks
- configure OpenVPM with documented settings
- run deployment/backup/monitoring automation outside OpenVPM
- build separate EchoVetEHR services in sibling directories
- contribute generic improvements upstream

Forbidden by default:

- editing OpenVPM source files for EchoVetEHR features
- maintaining a private OpenVPM fork
- bypassing OpenVPM's application/API layer for normal workflows
- copying proprietary EchoVetEHR code into OpenVPM

## Current Upstream Shape

OpenVPM is a pnpm/Turborepo project with:

- `apps/web` - Next.js application
- `apps/docs` - documentation app
- `packages/db` - PostgreSQL/Drizzle schema and seed data
- `packages/api` - shared API package
- `docker/docker-compose.yml` - local PostgreSQL and MinIO services

## Verification

Run this after any EchoVetEHR implementation work:

```bash
git -C openvpm status --short
```

Expected output: no modified files.
