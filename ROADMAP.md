# EchoVetEHR - Implementation Roadmap

> **Product:** EchoVetEHR — see `PDD-EchoVetEHR-v0.2.md` for the product contract (target user, MVP scope, readiness definition, risks).
>
> **Target user:** single-location companion-animal general practice, 1–5 doctors (PDD §2). Multi-location, ER/specialty, mobile, equine, and shelter are out of v1 scope.
>
> **Goal:** production readiness per PDD §3 — a real pilot clinic running its full business day on EchoVetEHR with backups, monitoring, RBAC/MFA, migration sign-off, and rollback.
>
> **Architecture posture:** OpenVPM-first veterinary EHR/PIMS. EchoVetEHR builds beside stock OpenVPM through APIs, webhooks, deployment automation, and separate services. **Do not modify OpenVPM core.** EchoVetEHR owns identity/auth/RBAC (PDD §8.1).
>
> **Compliance posture:** U.S. veterinary baseline with state-configurable overlays for records, VCPR, telemedicine, prescribing, controlled substances, payments, and privacy. **Controlled-substance module is deferred to product Phase C (PDD §5.5); MVP clinics keep their existing CS log.**
>
> **No fake workflow policy:** Features that display or change practice data must be tested against real or seeded OpenVPM data. If OpenVPM has no data, the UI shows empty states, not hardcoded demo patients.

---

# Status Dashboard

> **Last updated:** 2026-07-06. Update this section whenever a phase changes status.

## At A Glance

Implementation phases map to product phases in PDD §4: **A = MVP** (one clinic in production), **B = v1.1**, **C-product = v1.2+**.

| Phase | Area | Product Phase | Status | What's Left |
|---|---|---|---|---|
| **0** | Foundation, OpenVPM bring-up, repo structure | A (MVP) | In Progress | Finish full Phase A API map; resolve `/api/v1` middleware issue upstream; verify acting-user attribution |
| **1** | Client and patient management | A (MVP) | Not Started | Search, create, view, household model, species/breed profile |
| **2** | Schedule, whiteboard, and clinic flow | A (MVP) | Not Started | Booking, check-in, rooming, multi-doctor workflow, checkout |
| **3** | Medical records and veterinary clinical workflows | A (MVP) | Not Started | SOAP, vaccines, labs, documents, prescriptions (non-CS), VCPR gates |
| **6** | Billing, inventory, payments | A (MVP) | Not Started | Invoices, payments, stock, lot tracking (CS log items deferred) |
| **C** | Veterinary compliance overlays | A (MVP) | Not Started | State rules engine (tri-state, fail-closed), US-DEFAULT + pilot state overlay |
| **7** | Infrastructure, security, managed cloud | A (MVP) | Not Started | Auth/RBAC/MFA, Docker/dev, backups, monitoring, secrets, deploy path |
| **M** | Migration (subset of Phase I) | A (MVP) | Not Started | Legacy CSV import, reconciliation report, dry-run workflow |
| **8** | Validation and beta go-live | A (MVP) | Not Started | Migration sign-off, compliance review, security pass, pilot clinic |
| **4** | AI features | B (v1.1) | Not Started | Scribe, summaries, dosing assist, lab interpretation, client comms drafts |
| **5** | Client portal and communications | B (v1.1) | Not Started | Portal, SMS/email, reminders, refill requests |
| **I** | Integrations (non-migration) | B (v1.1) | Not Started | Labs/diagnostics, SMS/email, telemedicine, accounting export |
| **CS** | Controlled-substance module | C (v1.2+) | Deferred | Append-only CS logs, reconciliation, PDMP config (PDD §5.5) |
| **9** | Market readiness | C (v1.2+) | Deferred | Multi-clinic tenancy, admin console, subscription billing, onboarding |
| **10** | Advanced network and analytics | C (later) | Deferred | Referral network, benchmarking, advanced AI, group analytics |

**Legend:** Done · In Progress · At Risk · Blocked · Not Started · Deferred

## What's Done

- PDD v0.2 created: `PDD-EchoVetEHR-v0.2.md` (supersedes v0.1; adds target user, MVP scope, readiness definition, auth ownership, migration strategy, risk register)
- Rules created under `.devin/rules/`
- Prime boundary established: **stock OpenVPM only, no proprietary OpenVPM core modifications**
- Compliance posture established: **U.S. baseline plus state overlays, fail-closed on unknown rules**
- Product decisions locked: single-office target, EchoVet-owned auth, controlled substances deferred
- Stock OpenVPM cloned and pinned at commit `1bc5c33fec23a616bad571a2a3ef3f5b291a422f`
- OpenVPM Docker services, database schema, and upstream seed data are running locally
- EchoVet frontend reads real OpenVPM client/patient rows through `/api/v1` with a documented local session-cookie workaround
- Boundary check script added at `scripts/check-openvpm-boundary.sh`
- Dev bootstrap script added at `scripts/create-openvpm-dev-api-key.mjs`

## Prioritized Remaining Work

### P0 - Project Bring-Up

- Complete the full Phase A API map beyond client/patient reads: schedule, SOAP, vaccines, prescriptions, billing, inventory, documents, migration/import.
- Resolve or upstream the OpenVPM middleware issue that redirects `/api/v1/*` before API-key auth.
- Verify OpenVPM API auth model and acting-user attribution support (PDD §8.1 open item).
- Expand EchoVetEHR service skeleton beyond the frontend shell.

### P1 - Minimum Clinic Workflow (MVP core)

- EchoVet auth, RBAC, MFA; user ↔ OpenVPM staff mapping.
- Client/patient search and profile.
- Schedule and real-time whiteboard (multi-doctor).
- SOAP record with vaccines, weight, allergies, prescriptions (non-controlled), and documents.
- Invoice and payment path.
- VCPR check before prescription/refill workflow.

### P2 - MVP Completion

- State overlay service (US-DEFAULT + pilot state, tri-state schema, fail-closed).
- Migration/import workflow from CSV or legacy PIMS exports with reconciliation report and dry-run (PDD §12).
- Managed cloud, backups + restore test, monitoring, secrets, deploy path.
- Pilot validation and go-live gates (Phase 8).

### P3 - Post-MVP (Product Phases B/C)

- AI scribe/review/audit service (§9 gating).
- Client portal and communications.
- Lab/diagnostics and other integrations.
- Controlled-substance module (deferred, PDD §5.5).
- Multi-clinic tenancy and market readiness.

---

# Roadmap Compliance

## PDD Compliance

- **Entity owner:** `[OPENVPM]` for canonical PIMS data; `[ECHOVET]` for compliance overlays, AI audit metadata, hosting telemetry, migration logs, and premium workflow metadata; `[BOTH]` only for derived/cache workflow state.
- **PDD sections consulted (v0.2):** §4 MVP Scope And Phasing, §6 License And OpenVPM Boundary, §8 Data Ownership Map, §8.1 Identity And Auth Ownership, §9 AI Policy, §10 State Overlay Model, §12 Migration Strategy, §13 Risk Register.
- **Boundary rules consulted:** `.devin/rules/openvpm-boundary.md` Rules 0-6.
- **State overlay impact:** records, VCPR, telemedicine, prescribing, controlled substances, payments, privacy.
- **Justification:** The roadmap sequences OpenVPM bring-up first and keeps proprietary EchoVetEHR value in separate services around stock OpenVPM.

## Veterinary Compliance

- **Jurisdiction model:** U.S. baseline + state overlay.
- **Overlay required:** yes for records, VCPR, prescribing, telemedicine, controlled substances, and PDMP-sensitive workflows.
- **Affected rules:** records, VCPR, telemedicine, prescribing, controlled substances, payments, privacy.
- **Fail-closed behavior:** high-risk workflows remain disabled or require admin/legal configuration when a state rule is unknown.
- **Audit trail:** AI writes, record changes, prescribing, controlled-substance events, payment actions, and compliance override decisions must be logged.

---

# Deployment And Update Workflow

> Final deployment mechanics will be confirmed after OpenVPM is cloned and its runtime model is verified.

## Golden Rule

**Do not edit OpenVPM core to ship EchoVetEHR features.** If a feature cannot be built through OpenVPM APIs, webhooks, configuration, or a separate service, stop and decide whether to contribute upstream, publish an AGPL-covered change, or defer.

## Expected Repo Shape

```text
EchoVetEHR/
├── openvpm/                  - stock OpenVPM checkout or submodule, AGPLv3
├── frontend/                 - EchoVetEHR shell or branded extensions, proprietary if separate
├── api-server/               - EchoVetEHR API layer, compliance gates, AI audit
├── services/                 - migration, state overlays, analytics, notifications
├── admin-console/            - managed hosting and clinic ops console
├── database/                 - EchoVet-owned schemas only
├── docs/
├── .devin/rules/
├── ROADMAP.md
└── PDD-EchoVetEHR-v0.2.md
```

## Anti-Patterns

- Editing OpenVPM source for proprietary behavior.
- Creating a private long-lived OpenVPM fork.
- Writing directly to OpenVPM database tables for normal application workflows.
- Storing canonical client/patient/medical records in EchoVetEHR services.
- Claiming ONC certification or routine HIPAA requirement for animal records.
- Allowing AI to silently finalize medical records, prescriptions, invoices, or controlled-substance logs.

---

# Table Of Contents

- [Status Dashboard](#status-dashboard)
- [Roadmap Compliance](#roadmap-compliance)
- [Deployment And Update Workflow](#deployment-and-update-workflow)
- [Phase 0 - Core Foundation](#phase-0---core-foundation)
- [Phase 1 - Client And Patient Management](#phase-1---client-and-patient-management)
- [Phase 2 - Schedule, Whiteboard, And Clinic Flow](#phase-2---schedule-whiteboard-and-clinic-flow)
- [Phase 3 - Medical Records And Clinical Workflow](#phase-3---medical-records-and-clinical-workflow)
- [Phase 4 - AI Features](#phase-4---ai-features)
- [Phase 5 - Client Portal And Communications](#phase-5---client-portal-and-communications)
- [Phase 6 - Billing, Inventory, Payments, And Controlled Substances](#phase-6---billing-inventory-payments-and-controlled-substances)
- [Phase C - Veterinary Compliance Overlays](#phase-c---veterinary-compliance-overlays)
- [Phase 7 - Infrastructure, Security, And Managed Cloud](#phase-7---infrastructure-security-and-managed-cloud)
- [Phase I - Integrations](#phase-i---integrations)
- [Phase 8 - Validation And Beta Go-Live](#phase-8---validation-and-beta-go-live)
- [Phase 9 - Market Readiness](#phase-9---market-readiness)
- [Phase 10 - Advanced Network And Analytics](#phase-10---advanced-network-and-analytics)
- [How To Test Each Phase](#how-to-test-each-phase)

---

## Phase 0 - Core Foundation

**Goal:** Bring up stock OpenVPM, establish EchoVetEHR repo structure, and prove EchoVetEHR can read/write through OpenVPM-supported interfaces without modifying OpenVPM core.

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| 0.1 | Clone OpenVPM from GitHub | Done | `openvpm/` is stock upstream at `1bc5c33fec23a616bad571a2a3ef3f5b291a422f`; boundary script currently passes |
| 0.2 | Verify OpenVPM license and runtime docs | Done | README/license captured in `docs/openvpm-source-notes.md` |
| 0.3 | Run OpenVPM locally | Done | OpenVPM web app runs locally; `/api/health` reports database OK |
| 0.4 | Seed or create practice data | Done | Seeded `Neighborhood Veterinary`: 25 clients, 40 patients, 189 appointments, invoices, products, SOAP notes |
| 0.5 | Map public API and webhooks | In Progress | `docs/openvpm-api-map.md` maps health, client, patient, appointment-create routes and endpoint gaps; full Phase A map still open |
| 0.6 | Verify OpenVPM auth and acting-user attribution | At Risk | API keys are practice-scoped; `/api/v1/*` currently needs a session cookie due middleware; acting-user attribution for EchoVet writes still unresolved |
| 0.7 | Establish EchoVetEHR service skeleton | In Progress | Frontend server calls OpenVPM client/patient APIs via `frontend/src/lib/openvpmClient.ts`; auth/RBAC service not started |
| 0.8 | Boundary check automation | Done | `scripts/check-openvpm-boundary.sh` detects local modifications under `openvpm/` |

**Exit criteria:** OpenVPM runs locally with seeded practice data. EchoVetEHR can call OpenVPM through an approved interface. Boundary tooling confirms no OpenVPM source modifications.

---

## Phase 1 - Client And Patient Management

**Goal:** Build the client/patient foundation that maps cleanly to veterinary households and multi-pet relationships.

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| 1.1 | Client search | Not Started | Search seeded client by name, phone, email |
| 1.2 | Patient search | Not Started | Search seeded patient by name, species, breed, microchip |
| 1.3 | Multi-pet household view | Not Started | One client displays multiple linked patients |
| 1.4 | Patient profile header | Not Started | Shows species, breed, sex, age, weight, alerts |
| 1.5 | Create client and patient | Not Started | New records appear in OpenVPM through approved API |
| 1.6 | Record export checkpoint | Not Started | Client/patient data export includes user-created records |

**Exit criteria:** A staff user can create, search, and view a real client and patient in OpenVPM-backed data without any hardcoded demo records.

---

## Phase 2 - Schedule, Whiteboard, And Clinic Flow

**Goal:** Full general-practice visit flow from booking to checkout.

```text
Front Desk       Technician/Nurse      Veterinarian        Front Desk
-----------      ----------------      ------------        ----------
Book visit  ->   Check in/room   ->    Exam/SOAP     ->    Checkout
Client call      Weight/vitals         Orders/Rx           Invoice/pay
Reminders        History/intake        Plan/estimate       Follow-up
```

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| 2.1 | Day/week schedule | Not Started | Seeded appointment appears at correct local time |
| 2.2 | Appointment create/reschedule/cancel | Not Started | Changes persist in OpenVPM |
| 2.3 | Check-in status flow | Not Started | Scheduled -> checked-in -> roomed -> with-doctor -> checkout |
| 2.4 | Live whiteboard | Not Started | Two browser sessions see status updates |
| 2.5 | Intake and chief complaint | Not Started | Intake appears in visit context |
| 2.6 | Checkout handoff | Not Started | Doctor plan appears for front desk checkout |
| 2.7 | Follow-up scheduling | Not Started | Follow-up appointment links to original visit |

**Exit criteria:** Complete one realistic visit from appointment booking through checkout using OpenVPM-backed records.

---

## Phase 3 - Medical Records And Clinical Workflow

**Goal:** Veterinary medical record workflows for everyday companion-animal practice.

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| 3.1 | SOAP editor | Not Started | Save/reopen SOAP note through OpenVPM |
| 3.2 | Weight and vitals trends | Not Started | Add weight; trend chart updates |
| 3.3 | Problems/diagnoses and alerts | Not Started | Active condition appears in patient context |
| 3.4 | Vaccination records and certificates | Not Started | Vaccine appears with due date/certificate |
| 3.5 | Lab results display | Not Started | Seeded lab values show units/reference ranges |
| 3.6 | Document upload/linking | Not Started | PDF/image appears on patient record |
| 3.7 | Prescriptions and refill workflow | Not Started | VCPR gate is checked before write |
| 3.8 | Estimates and treatment plans | Not Started | Estimate converts to invoice or visit charges |
| 3.9 | Euthanasia/aftercare documentation | Not Started | Sensitive workflow logs required consents |

**Exit criteria:** A veterinarian can complete a visit with SOAP, vaccines, prescriptions, documents, and treatment plan data, with VCPR checks applied where required.

---

## Phase 4 - AI Features (Product Phase B, v1.1)

**Goal:** AI that reduces documentation and staff workload while keeping clinical control with the veterinary team. All items are governed by the canonical §9 gating rule in PDD v0.2. Not scheduled before pilot go-live.

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| 4.1 | AI scribe draft | Not Started | Transcript produces editable SOAP draft |
| 4.2 | Visit summary | Not Started | Summary cites patient context and visit note |
| 4.3 | Dosing assistant | Not Started | Uses species, weight, route, concentration, dose range |
| 4.4 | Lab interpretation assist | Not Started | Flags abnormal values with veterinarian review |
| 4.5 | Discharge instructions draft | Not Started | Client-facing draft requires staff approval |
| 4.6 | Reminder/outreach draft | Not Started | Overdue vaccines produce reviewable message draft |
| 4.7 | AI audit log | Not Started | Accepted/rejected/edit metadata stored in EchoVet service |
| 4.8 | Controlled-substance AI guard | Not Started | CS-related suggestion requires extra confirmation |

**Exit criteria:** AI can draft a SOAP note and client instructions from a real visit, but no AI output writes to the medical record without explicit user acceptance.

---

## Phase 5 - Client Portal And Communications (Product Phase B, v1.1)

**Goal:** Client-facing tools for appointment requests, reminders, records, invoices, and care instructions.

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| 5.1 | Client portal auth | Not Started | Client sees only their household patients |
| 5.2 | Appointment requests | Not Started | Request appears in staff queue |
| 5.3 | Vaccine and care reminders | Not Started | Due patient creates reminder candidate |
| 5.4 | Refill requests | Not Started | Request triggers VCPR and prescription review |
| 5.5 | Two-way SMS/email inbox | Not Started | Message thread attaches to client record |
| 5.6 | Estimates and invoices | Not Started | Client can view estimate/invoice status |
| 5.7 | Records release/export | Not Started | Export follows state overlay and clinic policy |

**Exit criteria:** A client can log in, request an appointment/refill, view approved records, and communicate with the clinic without seeing another client's data.

---

## Phase 6 - Billing, Inventory, And Payments

**Goal:** Operational workflows that keep the clinic financially organized. **Controlled-substance logging is deferred to the CS module (PDD §5.5); Schedule II–V drugs are marked unmanaged and the clinic keeps its existing CS log.**

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| 6.1 | Charge capture from visit | Not Started | Administered service appears on invoice |
| 6.2 | Invoice and payment workflow | Not Started | Invoice paid via hosted payment provider |
| 6.3 | End-of-day reconciliation | Not Started | Payments export for accounting |
| 6.4 | Inventory auto-deduction | Not Started | Vaccine/med administration reduces stock (non-CS only) |
| 6.5 | Lot/batch and expiration tracking | Not Started | Dispense records include lot where applicable |
| 6.6 | Reorder alerts and purchase orders | Not Started | Low stock creates reorder task |
| 6.7 | CS boundary marking | Not Started | Schedule II–V items are flagged unmanaged; no automated CS dispensing/inventory paths exist |
| 6.8 | Payment dispute/refund tracking | Not Started | Refund logs source invoice and user |

**Exit criteria:** A clinic can complete a paid visit and decrement non-CS inventory, with controlled substances explicitly excluded and documented.

---

## Phase CS - Controlled-Substance Module (Deferred, Product Phase C)

**Goal:** DEA-grade CS logging per PDD §5.5. Do not start before a successful pilot go-live.

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| CS.1 | Append-only CS log | Deferred | Dispense/administer/waste creates append-only entry |
| CS.2 | Inventory count reconciliation | Deferred | Discrepancy creates correction entry, not overwrite |
| CS.3 | Inspection export | Deferred | CS log exports in inspection-ready format |
| CS.4 | PDMP/state config | Deferred | CS workflow surfaces state-specific requirements |

**Exit criteria:** CS logs are immutable, reconciled, exportable, and governed by the state overlay.

---

## Phase C - Veterinary Compliance Overlays

**Goal:** Make state-specific veterinary requirements configurable, reviewable, and testable.

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| C.1 | U.S. default overlay schema | Not Started | Default config loads with conservative values |
| C.2 | State overlay registry | Not Started | Clinic selects operating state |
| C.3 | VCPR rules engine | Not Started | Prescription blocked when VCPR requirement unmet |
| C.4 | Telemedicine rule gate | Not Started | Telemedicine action follows selected state rule |
| C.5 | Record retention settings | Not Started | Export/delete/archive behavior references overlay |
| C.6 | PDMP/controlled-substance config | Not Started | CS workflow surfaces state-specific requirements |
| C.7 | Consent and release templates | Not Started | Record release uses clinic/state template |
| C.8 | Compliance override audit | Not Started | Override logs user, reason, jurisdiction, timestamp |

**Exit criteria:** High-risk workflows are governed by a versioned state overlay and fail closed when required rules are missing.

---

## Phase 7 - Infrastructure, Security, And Managed Cloud

**Goal:** Production-grade hosting without lock-in.

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| 7.1 | Local Docker/dev stack | Not Started | One command starts OpenVPM + EchoVet services |
| 7.2 | Secrets management | Not Started | No secrets committed; local env templates only |
| 7.3 | EchoVet auth, RBAC, MFA (PDD §8.1) | Not Started | EchoVet-owned login with MFA; roles restrict patient, billing, prescribing, admin actions; user ↔ OpenVPM staff mapping attributes record changes |
| 7.4 | Backups and restore test | Not Started | Restore seeded clinic to new environment |
| 7.5 | Monitoring and logs | Not Started | Health checks and error logs visible |
| 7.6 | Audit log retention | Not Started | Security/audit logs exportable |
| 7.7 | Boundary audit script | Not Started | CI fails if `openvpm/` has unauthorized modifications |
| 7.8 | Managed cloud deployment | Not Started | Staging environment accessible over HTTPS |

**Exit criteria:** EchoVetEHR can run in staging with backups, monitoring, secrets, RBAC, and a boundary check proving OpenVPM remains stock.

---

## Phase I - Integrations

**Goal:** Connect the clinic's surrounding ecosystem without making OpenVPM modifications.

**Note:** I.1 (migration) is an MVP deliverable ("Phase M" in the dashboard) per PDD §12 — dry-run first, reconciliation report, clinic sign-off before cutover. The remaining integrations are product Phase B.

| # | Integration | Status | Real Data Test |
|---|---|---|---|
| I.1 | Legacy PIMS CSV import (MVP) | Not Started | Clients/patients imported with reconciliation report; dry-run reviewed on staging before cutover |
| I.2 | Payment provider | Not Started | Hosted checkout posts paid invoice status |
| I.3 | SMS/email provider | Not Started | Reminder sends and logs to client communication thread |
| I.4 | Lab/diagnostics import | Not Started | Lab result attaches to patient record |
| I.5 | Imaging/document import | Not Started | DICOM/PDF/image reference appears in chart |
| I.6 | Telemedicine provider | Not Started | Visit context links to telemedicine session |
| I.7 | Accounting export | Not Started | Daily revenue export imports to accounting tool |
| I.8 | Microchip/registry lookup | Not Started | Microchip value stored and searchable |

**Exit criteria:** At least one external service round-trips real data through approved APIs or separate EchoVetEHR services.

---

## Phase 8 - Validation And Beta Go-Live

**Goal:** Make the system safe enough for a pilot clinic.

| # | Gate | Status | Real Data Test |
|---|---|---|---|
| 8.1 | Click-count audit | Not Started | Common tasks benchmarked against target clicks |
| 8.2 | Migration dry run | Not Started | Legacy export imported and reconciled |
| 8.3 | Veterinary compliance review | Not Started | State overlay and VCPR workflow reviewed |
| 8.4 | Security review | Not Started | Auth, RBAC, logs, backups, secrets checked |
| 8.5 | AI safety review | Not Started | AI cannot write without acceptance |
| 8.6 | Controlled-substance boundary review | Not Started | CS module confirmed absent/unmanaged, clinic's external CS log procedure documented (PDD §5.5) |
| 8.7 | Pilot clinic training | Not Started | Staff can complete standard workflows |
| 8.8 | Beta go-live | Not Started | First clinic completes first production day |

**Exit criteria:** Pilot clinic can run a complete day of appointments with support, rollback, backups, compliance controls, and no OpenVPM core modifications.

---

## Phase 9 - Market Readiness (Product Phase C, Deferred)

**Goal:** Turn the pilot into a repeatable hosted product. Not scheduled before a successful single-office pilot; v1 tenancy is one-clinic-per-environment (PDD §2).

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| 9.1 | Multi-clinic tenancy model | Not Started | Two clinics isolated in separate environments/data scopes |
| 9.2 | Platform admin console | Not Started | Create/suspend/manage clinic tenant |
| 9.3 | Subscription billing | Not Started | Clinic subscription provisions hosted environment |
| 9.4 | Self-serve onboarding | Not Started | Clinic completes setup without engineering |
| 9.5 | Migration wizard | Not Started | Import progress, errors, and reconciliation visible |
| 9.6 | Support tools | Not Started | Support can inspect logs without accessing record content by default |
| 9.7 | Public documentation | Not Started | Install, export, security, compliance docs published |
| 9.8 | Sales/demo environment | Not Started | Demo resets safely and contains no real client data |

**Exit criteria:** A new clinic can sign up, migrate seed data, train staff, and go live with a repeatable playbook.

---

## Phase 10 - Advanced Network And Analytics

**Goal:** Longer-term capabilities that become possible because the platform is open and structured.

| # | Feature | Status | Real Data Test |
|---|---|---|---|
| 10.1 | Referral workflows | Later | Referral packet created from approved records |
| 10.2 | Specialty/ER handoff | Later | Visit summary shared with consent |
| 10.3 | Population health reminders | Later | Overdue care campaigns generated by cohort |
| 10.4 | Group analytics | Later | Multi-location dashboard aggregates de-identified KPIs |
| 10.5 | Benchmarking | Later | Clinic compares utilization/revenue trends safely |
| 10.6 | Advanced AI ops agent | Later | Agent can prepare worklists; writes remain gated |
| 10.7 | Open veterinary data model contributions | Later | Generalizable improvements proposed upstream |

**Exit criteria:** EchoVetEHR becomes not just a PIMS wrapper, but a network-aware operations and intelligence layer while preserving clinic data ownership.

---

# How To Test Each Phase

## Phase-Level Test Standard

Each phase must prove:

- no OpenVPM core modifications were made
- canonical practice data remains in OpenVPM
- EchoVetEHR-owned data is limited to overlays, metadata, audits, analytics, hosting, or migration logs
- state overlay impact is documented
- AI writes are gated where AI is involved
- controlled-substance actions are append-only where controlled substances are involved
- tests use real or seeded OpenVPM data

## Required Verification Commands

These will be finalized after OpenVPM is cloned. Expected categories:

```bash
# Boundary check
git -C openvpm status --short

# EchoVet unit tests
npm test

# EchoVet type/build checks
npm run build

# E2E clinic workflow
npm run test:e2e
```

## Current Open Questions

- Where exactly should stock OpenVPM live: `openvpm/` as a normal checkout, git submodule, or external sibling folder?
- Which OpenVPM APIs are stable enough for every required write path? (Resolved by Phase 0 API map, PDD §7.2.)
- Does OpenVPM's API support per-user tokens or acting-user attribution? (PDD §8.1 open item, Phase 0.6.)
- Which EchoVetEHR features should be open-source upstream contributions versus separate proprietary services?
- Which launch state should be the first fully source-cited overlay after `US-DEFAULT`? (Decided by pilot clinic's operating state.)
- Which pilot clinic? Target profile is decided (single-office companion-animal GP, 1–5 doctors, PDD §2); a specific clinic still needs to be identified.
- Which legacy PIMS does the pilot clinic use? (Determines first targeted migration mapper, PDD §12.)
