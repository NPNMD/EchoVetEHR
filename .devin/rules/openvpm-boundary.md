# EchoVetEHR - OpenVPM Boundary Rules

## Core Principle

OpenVPM is the open-source veterinary PIMS system of record. EchoVetEHR is a separate product layer around stock OpenVPM. The two must not collapse into a private modified OpenVPM fork.

## Hard Rules

### Rule 0 - Do Not Modify OpenVPM Core

No EchoVetEHR task may edit OpenVPM source files to implement proprietary behavior.

Forbidden:

- editing OpenVPM application source files
- copying proprietary EchoVetEHR logic into OpenVPM
- maintaining a private long-lived OpenVPM fork
- monkey-patching OpenVPM internals at runtime
- bypassing OpenVPM's application/API layer for normal writes

Allowed:

- run stock OpenVPM
- configure stock OpenVPM through documented settings
- call OpenVPM public APIs
- consume OpenVPM webhooks
- build separate EchoVetEHR services beside OpenVPM
- contribute general improvements upstream

### Rule 1 - AGPLv3 Impact Check

OpenVPM is AGPLv3. If a proposed change modifies OpenVPM and is served over a network, assume source-sharing obligations may apply.

Before any work that touches OpenVPM internals, document one of:

- no OpenVPM source modification
- upstream contribution planned
- AGPL-covered change intentionally published
- legal review required

Default answer: no OpenVPM source modification.

### Rule 2 - Use OpenVPM APIs And Webhooks

EchoVetEHR application code must use OpenVPM's public REST API, documented internal API, or webhooks for normal workflows.

Direct database writes are prohibited for application behavior. Migration or repair scripts require explicit documentation, backup/rollback steps, and a one-time operational purpose.

### Rule 3 - Keep Proprietary Code Separate

EchoVetEHR proprietary code belongs outside OpenVPM, for example:

- `frontend/`
- `api-server/`
- `services/`
- `admin-console/`
- `database/`
- `docs/`
- `scripts/`

Do not import or statically link OpenVPM application internals into proprietary EchoVetEHR services. Communicate over APIs.

### Rule 4 - Data Ownership Tags

Every data entity touched by EchoVetEHR must be tagged:

- `[OPENVPM]` - canonical in OpenVPM
- `[ECHOVET]` - canonical in EchoVetEHR services
- `[BOTH]` - canonical in OpenVPM with EchoVet cache/workflow metadata

### Rule 5 - AI Writes Are Gated

AI may draft SOAP notes, summaries, reminders, dosing suggestions, and client communications. AI must not silently write or finalize veterinary records, prescriptions, invoices, or controlled-substance logs.

Every AI write path needs:

- explicit user review/acceptance
- audit metadata
- target record reference
- rejection/edit path

### Rule 6 - Prefer Upstream Over Private Patch

If OpenVPM lacks a needed capability, choose in this order:

1. build around it through APIs/webhooks
2. open an upstream issue or discussion
3. contribute a general upstream PR
4. intentionally publish an AGPL-covered extension/fork
5. defer the feature

Private patches are not an acceptable default.

## Required Comment Block

Every EchoVetEHR service file that calls OpenVPM must include a short top-of-file block:

```ts
/**
 * OpenVPM interactions:
 *   READ  GET /api/v1/... -> purpose
 *   WRITE POST /api/v1/... -> purpose
 *
 * Data ownership:
 *   [OPENVPM] Client/patient/record data remains canonical in OpenVPM.
 *   [ECHOVET] Local metadata is limited to workflow/config/audit records.
 */
```
