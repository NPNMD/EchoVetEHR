# OpenVPM API Map

**Date:** July 6, 2026  
**OpenVPM commit:** `1bc5c33fec23a616bad571a2a3ef3f5b291a422f`  
**EchoVet PDD:** `PDD-EchoVetEHR-v0.2.md`

## Boundary

OpenVPM remains a stock upstream checkout. EchoVetEHR reads OpenVPM through public HTTP endpoints only. No OpenVPM source files are modified for this mapping.

## Authentication

OpenVPM v1 REST endpoints use API keys:

- Header: `Authorization: Bearer <key>` or `X-API-Key: <key>`
- Key prefix: `ovpm_`
- Required scopes are enforced per route.
- Available scopes from `openvpm/apps/web/lib/api-auth.ts`: `clients:read`, `patients:read`, `appointments:read`, `appointments:write`, `agent:run`, `*`.

Phase 0 open item from PDD §8.1: the REST API authenticates at API-key/practice level. Acting-user attribution for EchoVet-owned identity still needs verification before clinical writes.

### Middleware Finding

The route handlers above exist, but the current stock OpenVPM Next.js middleware redirects `/api/v1/*` to `/login` before API-key auth runs unless the request also has a valid OpenVPM session cookie. Evidence from local bring-up:

- `GET /api/health` returns healthy without auth.
- `GET /api/v1/clients` with only `Authorization: Bearer <key>` returns `307 Location: /login`.
- `GET /api/v1/clients` with both the API key and a local NextAuth session cookie returns JSON rows.

Production implication: this should be fixed upstream or formally exposed by OpenVPM before EchoVet relies on API-key-only server-to-server reads. For local Phase 0 work, EchoVet uses `OPENVPM_SESSION_COOKIE` as a dev-only workaround. This is not the production auth design.

## Public REST Endpoints

| Capability | Endpoint | Method | Scope | Status | Notes |
|---|---|---:|---|---|---|
| Health check | `/api/health` | GET | none | Supported | Reports DB and hosted/self-host mode. |
| List clients | `/api/v1/clients?limit=&offset=` | GET | `clients:read` | Supported with dev workaround | Returns `{ data, pagination }`; currently needs session cookie because middleware catches `/api/v1/*`. |
| Get client | `/api/v1/clients/:id` | GET | `clients:read` | Supported with dev workaround | Single client; route exists; same middleware caveat. |
| List patients | `/api/v1/patients?limit=&offset=&client_id=` | GET | `patients:read` | Supported with dev workaround | Returns `{ data, pagination }`; currently needs session cookie because middleware catches `/api/v1/*`. |
| Get patient | `/api/v1/patients/:id` | GET | `patients:read` | Supported with dev workaround | Single patient; route exists; same middleware caveat. |
| Create appointment | `/api/v1/appointments` | POST | `appointments:write` | Supported with dev workaround | Dispatches `appointment.created` webhook; do not use for EchoVet clinical writes until acting-user attribution is resolved. |
| List appointments | none in `/api/v1` | GET | `appointments:read` | Needs upstream/API work | tRPC has appointment list, but EchoVet should avoid private tRPC coupling until auth/attribution is decided. |
| Whiteboard read | none in `/api/v1` | GET | unknown | Needs upstream/API work | OpenVPM has tRPC whiteboard router, but no public REST route. |
| Billing/inventory public reads | none in `/api/v1` | GET | unknown | Needs upstream/API work | Available inside OpenVPM app routers, not mapped to public REST in Phase 0. |

## EchoVet Phase 0 Integration Decision

The first EchoVet real-data shell uses only:

- `/api/health`
- `/api/v1/clients`
- `/api/v1/patients`

Schedule/whiteboard/inventory/billing cards show empty or unavailable states until a supported public API path exists. This follows the no-fake-workflow policy: no made-up appointments, invoices, or inventory counts.

Current local evidence from seeded OpenVPM:

- Practice: `Neighborhood Veterinary`
- Clients returned: 25 total
- Patients returned: 40 total
- Example clients returned by API: Maria Gonzalez, James Patterson
- Example patients returned by API: Luna, Max

## Environment Variables

EchoVet frontend server reads:

- `OPENVPM_BASE_URL` — default `http://localhost:3000`
- `OPENVPM_API_KEY` — required for `/api/v1` data
- `OPENVPM_SESSION_COOKIE` — local dev workaround for current OpenVPM middleware redirect; do not treat as the production auth model

If `OPENVPM_API_KEY` is missing, EchoVet shows an unconfigured state and empty client/patient data.
