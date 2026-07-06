# EchoVetEHR Project Design Document (PDD)

**Version:** 0.2
**Date:** July 6, 2026
**Supersedes:** `PDD-EchoVetEHR-v0.1.md`
**Product:** EchoVetEHR
**Project:** Veterinary EHR/PIMS experience built around stock OpenVPM without modifying OpenVPM core
**Compliance posture:** U.S. veterinary baseline with state-configurable overlays

**Changes from v0.1:** added target user profile (§2), production readiness definition and success metrics (§3), MVP scope and phasing (§4), auth/identity ownership (§8.1), migration strategy (§12), risk register (§13); tightened overlay schema to explicit tri-state values (§10); consolidated AI write-gating into one canonical rule (§9); added offline/degraded-mode stance (§7.3); deferred controlled-substance module out of MVP (§4, §5.5).

---

## 1. Executive Summary

EchoVetEHR is a modern veterinary EHR/PIMS experience built on top of OpenVPM, a free, open-source, API-first veterinary practice management system. The product goal is to give veterinary clinics a fast, AI-ready, compliance-aware workflow without locking clinics into closed data formats or proprietary integration gates.

EchoVetEHR is not a human EHR and does not target ONC certification. Veterinary records are governed primarily by state veterinary practice acts, state board rules, VCPR requirements, controlled-substance rules, consumer privacy rules, and contractual/security expectations. EchoVetEHR treats those requirements as configurable overlays rather than hardcoding one state's rules into the product.

The key architectural decision is this:

> **EchoVetEHR does not modify OpenVPM core.**

OpenVPM remains the open-source system of record. EchoVetEHR proprietary value lives beside it: managed hosting, backups, monitoring, state compliance overlays, onboarding, migration, premium workflow templates, AI review layers, analytics, support, and separate services that communicate with OpenVPM through public APIs.

## 2. Target User

EchoVetEHR v1 targets the **single-location companion-animal general practice**:

- One physical clinic location.
- One to roughly five veterinarians (multi-doctor is a first-class requirement, multi-location is not).
- Typical staff mix: front desk, technicians/nurses, veterinarians, practice manager/owner.
- Everyday GP workload: wellness exams, vaccines, sick visits, dentals, minor procedures, prescriptions and refills, reminders, invoicing.

Explicitly **out of scope for v1**: multi-location groups, emergency/specialty hospitals, mobile-only practices, equine/large-animal practices, shelters, and universities. The architecture should not preclude these, but no v1 feature is designed for them, and the roadmap does not schedule them before a successful single-office production deployment.

Design consequences:

- Role model must support multiple doctors with per-doctor schedules, task queues, and record attribution, but tenancy can be one-clinic-per-environment for v1.
- Compliance overlay is per clinic, keyed to the single operating state, with `US-DEFAULT` fallback.
- Pricing, onboarding, and support are sized for a practice manager, not an IT department.

## 3. Production Readiness Definition And Success Metrics

The v1 goal is **a real clinic running its full production day on EchoVetEHR**, not a demo.

"Production-ready" means all of the following are true:

1. A pilot clinic completes a full business day — booking, check-in, exams, SOAP, vaccines, prescriptions with VCPR gating, invoicing, payment — entirely in EchoVetEHR.
2. Nightly backups exist and a restore has been tested to a clean environment.
3. Monitoring, health checks, and error alerting are live; someone is paged when the clinic cannot work.
4. RBAC restricts patient, billing, prescribing, and admin actions by role; MFA is available for all staff accounts.
5. Legacy data has been migrated with a reconciliation report the clinic has signed off on.
6. The state overlay for the pilot clinic's state is versioned, source-cited, and reviewed.
7. Boundary tooling proves the OpenVPM checkout is stock (no local modifications).
8. A rollback path exists: the clinic can be restored to its previous state or previous software within one business day.

Initial success metrics (targets to refine with the pilot):

| Metric | Target |
|---|---|
| Migration fidelity | ≥ 99% of clients/patients imported and reconciled; 100% of discrepancies reported |
| Uptime during clinic hours | ≥ 99.5% |
| Common-task click counts | Booked appointment ≤ 5 clicks; completed SOAP ≤ typical workflow of incumbent PIMS or better |
| Support response | Same-business-day for workflow-blocking issues |
| Data exportability | Full clinic export runs end-to-end at any time, no vendor assistance required |
| AI safety | Zero AI writes to clinical records without explicit user acceptance (audited) |

## 4. MVP Scope And Phasing

Three product phases. The roadmap (`ROADMAP.md`) carries the detailed feature tables; this section is the contract for what ships when.

### Phase A — MVP: one clinic in production

- OpenVPM bring-up, API map, boundary tooling.
- EchoVetEHR auth/identity, RBAC, MFA (§8.1).
- Client/patient management, multi-pet households.
- Scheduling, whiteboard, visit flow (multi-doctor).
- SOAP records, vaccines, weight/vitals, documents, estimates.
- Prescriptions and refills with VCPR gating (non-controlled only).
- Invoicing and hosted payments.
- Migration/import from legacy PIMS export with reconciliation report (§12).
- `US-DEFAULT` overlay plus one fully source-cited state overlay (the pilot clinic's state).
- Production infrastructure: Docker stack, secrets, backups/restore, monitoring, staging + production deploy path.

### Phase B — v1.1: leverage

- AI scribe, visit summaries, discharge-instruction drafts, dosing assistant — all gated per §9.
- Client portal: appointment requests, reminders, refill requests, record access.
- Lab/diagnostics import; SMS/email provider integration.

### Phase C — v1.2 and later

- **Controlled-substance module** (deferred; see §5.5). Until it ships, EchoVetEHR does not manage CS logs — clinics continue their existing paper or third-party log, and the product documents this boundary explicitly.
- Additional state overlays as new clinics onboard.
- Multi-clinic tenancy, platform admin console, subscription billing, self-serve onboarding.
- Referral/network/analytics features.

Anything not listed above is deferred by default. Adding scope to Phase A requires updating this document.

## 5. Regulatory And Compliance Posture

### 5.1 Not A Human EHR

EchoVetEHR does not target ONC Health IT Certification. ONC certification, information-blocking rules, USCDI criteria, and CMS Promoting Interoperability requirements are designed for human health IT, not routine veterinary practice management software.

EchoVetEHR still adopts human-health-grade engineering practices where useful: role-based access, audit trails, encryption, exportability, backup/restore, change logs, and strong authentication.

### 5.2 HIPAA

Animal medical records are generally not protected health information under HIPAA because HIPAA protects individually identifiable human health information handled by covered entities and business associates. EchoVetEHR must not market itself as "HIPAA required" for ordinary animal records.

However, EchoVetEHR may process client personal information, payment information, staff data, and, in edge cases, human PHI if a clinic attaches human medical documents or occupational exposure records. The product therefore uses security defaults similar to regulated health software.

### 5.3 Veterinary Records

Veterinary medical record rules vary by state. EchoVetEHR provides a U.S. baseline and state overlays for: record retention period, record ownership language, client access and copy request deadlines, required record elements, correction/amendment handling, consent and authorization requirements, radiograph/lab/document release rules, VCPR requirements, telemedicine restrictions, prescription/refill rules, controlled-substance logging and inventory rules, and PDMP reporting requirements where applicable.

### 5.4 VCPR And Telemedicine

VCPR handling is a product-level compliance feature. EchoVetEHR must track when a VCPR is established, who established it, the patient/client relationship, last exam or premises visit, jurisdiction, and whether telemedicine-only care is allowed for the workflow.

Federal VCPR requirements may apply to certain drug uses, including extra-label drug use and veterinary feed directives. State overlays must be able to override or narrow telemedicine behavior.

### 5.5 Controlled Substances — Deferred Module

The controlled-substance module is **explicitly out of MVP scope** (Phase C). Rationale: DEA-grade immutability, inventory reconciliation, PDMP integration, and inspection-ready exports are the highest-regulatory-burden feature set in the product, and getting them wrong is worse than not shipping them. In MVP, the product must:

- clearly document that CS logging is not provided and clinics must continue their existing CS log,
- exclude Schedule II–V drugs from any dispensing/inventory automation (or clearly mark them unmanaged),
- apply the extra-confirmation AI guard (§9) to any CS-related suggestion regardless.

When the module ships, it must include: immutable append-only log entries for dispense/administer/waste/return/count events; user, timestamp, patient, client, drug, strength, quantity, lot, and location; inventory reconciliation and discrepancy workflow; role-gated corrections, never silent edits; exportable logs for inspection; and state overlay for PDMP and record-retention rules.

### 5.6 Payments And Consumer Privacy

EchoVetEHR uses hosted payment providers and does not store card data. Client personal information is subject to general U.S. privacy and consumer protection expectations and may trigger state privacy statutes depending on clinic size and jurisdiction.

## 6. License And OpenVPM Boundary

### 6.1 License Principle

OpenVPM is AGPLv3-licensed. AGPLv3 is compatible with an open-source product strategy, but it is not the same as a permissive license. If EchoVetEHR modifies OpenVPM and provides network access to users, those users may need to be offered the corresponding source code for the modified AGPL-covered work.

EchoVetEHR's business-safe default is:

> **Do not modify OpenVPM core. Build beside it through public APIs, configuration, deployment automation, and separate services.**

This document is not legal advice. Before commercial launch, counsel must review the actual architecture, repository layout, deployment topology, and customer license terms.

### 6.2 OpenVPM Modification Policy

Hard rule:

- No direct edits to OpenVPM source files for EchoVetEHR proprietary behavior.
- No private long-lived OpenVPM fork.
- No proprietary code copied into OpenVPM core.
- No database writes that bypass OpenVPM's application/API layer unless explicitly approved as an operational migration or repair script.

Allowed paths: run stock OpenVPM; configure it via documented settings; call its public REST APIs; subscribe to its webhooks; build separate EchoVetEHR services around it; contribute general improvements upstream; maintain deployment scripts and environment templates outside OpenVPM.

If a feature appears to require OpenVPM core changes, stop and choose one of:

1. implement it as a separate service using OpenVPM APIs
2. request or contribute an upstream OpenVPM change
3. make the feature explicitly open-source and publish the modified AGPL source — **warning:** this path publishes the implementation to competitors; do not use it for differentiating features without an explicit business decision
4. defer the feature

## 7. System Architecture

```text
Clinic browser
  -> EchoVetEHR frontend / managed shell
  -> EchoVetEHR API and services (auth, RBAC, compliance gates)
  -> OpenVPM public API / webhooks (service credentials, acting-user attribution)
  -> OpenVPM database and storage

Separate EchoVetEHR services:
  - identity/auth service (system of record for users, roles, sessions)
  - state compliance overlay service
  - AI review and audit service
  - migration/import tooling
  - backups, monitoring, admin console
  - analytics and reporting
  - premium template/protocol library
```

### 7.1 Key Invariants

- OpenVPM is the veterinary PIMS system of record for clinical and practice data.
- EchoVetEHR is the system of record for identity, sessions, and RBAC (§8.1).
- EchoVetEHR does not modify OpenVPM core.
- EchoVetEHR services communicate through documented APIs and webhooks.
- All AI writes are governed by the canonical gating rule in §9.
- Every record, prescription, payment, and (future) controlled-substance workflow must identify data owner and jurisdiction.

### 7.2 API Dependency Assumption

The entire architecture assumes OpenVPM's public API and webhooks are complete enough for every required read/write path. This is **unverified until Phase 0 of the roadmap completes**. The API map produced in Phase 0 must classify each required capability as: supported, supported-with-workaround, needs-upstream-contribution, or unsupported. Any "unsupported" finding on a Phase A feature triggers the §6.2 decision process before implementation planning continues. Track this in the risk register (§13).

### 7.3 Offline And Degraded Mode

EchoVetEHR v1 is cloud-first and requires internet connectivity. Stance:

- MVP: no offline mode. Mitigate with uptime targets, status page, and a documented paper fallback procedure for the clinic (who to call, what to write down, how to backfill).
- Post-MVP candidate: read-only cached "emergency access" view (today's schedule, patient alerts, current meds) that works during an outage. No offline writes are planned; sync conflict handling is not worth the risk for v1.

## 8. Data Ownership Map

Every data entity must be tagged with one owner:

- `[OPENVPM]` lives in OpenVPM as the system of record.
- `[ECHOVET]` lives only in EchoVetEHR services.
- `[BOTH]` has canonical data in OpenVPM and derived/cache/workflow data in EchoVetEHR.

| Entity | Owner | Notes |
|---|---|---|
| Users, credentials, sessions, MFA | `[ECHOVET]` | System of record for identity; see §8.1 |
| Roles and permissions (RBAC) | `[ECHOVET]` | Enforced at EchoVet API layer before any OpenVPM call |
| User ↔ OpenVPM staff mapping | `[BOTH]` | EchoVet identity mapped to OpenVPM staff records for attribution |
| Client demographics | `[OPENVPM]` | Read/write through OpenVPM API |
| Patient demographics/species/breed | `[OPENVPM]` | Read/write through OpenVPM API |
| Appointments | `[OPENVPM]` | Read/write through OpenVPM API |
| SOAP records | `[OPENVPM]` | AI may draft; accepted writes go through API |
| Vaccinations | `[OPENVPM]` | State overlay may affect certificates/reminders |
| Prescriptions | `[OPENVPM]` | VCPR and state prescribing checks in EchoVet before write |
| Invoices/payments | `[OPENVPM]` or `[BOTH]` | Hosted payment metadata may be EchoVet-owned |
| Inventory | `[OPENVPM]` | EchoVet may add analytics or reorder overlays |
| Controlled-substance logs | Deferred | Module deferred to Phase C; ownership decided against OpenVPM capability at that time |
| State compliance rules | `[ECHOVET]` | Versioned overlays by jurisdiction |
| AI prompts/templates | `[ECHOVET]` | Governed by §9 |
| AI audit metadata | `[ECHOVET]` | Avoid raw clinical transcript storage unless explicitly required |
| Migration job logs | `[ECHOVET]` | Import/export status and source mapping |
| Managed hosting telemetry | `[ECHOVET]` | No client/patient content unless needed for support |

### 8.1 Identity And Auth Ownership

**Decision: EchoVetEHR owns identity, authentication, sessions, MFA, and RBAC.** OpenVPM's internal user model is not the login surface.

Rationale: EchoVetEHR is the front door for all users; security posture (MFA, session policy, lockout, audit) must not depend on OpenVPM's auth feature set; and keeping identity in an EchoVet service avoids both AGPL entanglement and coupling to OpenVPM's user schema.

Mechanics:

- Staff log in to EchoVetEHR. EchoVet enforces RBAC before any request reaches OpenVPM.
- EchoVet services call OpenVPM with **service credentials**, passing acting-user attribution so every OpenVPM record change is traceable to a real person. If OpenVPM's API supports per-user tokens or an acting-user header, prefer that; otherwise maintain the attribution in the EchoVet audit log and, where possible, in OpenVPM record metadata.
- A mapping table links each EchoVet user to an OpenVPM staff record (for doctor attribution on SOAP notes, prescriptions, schedules).
- Direct access to OpenVPM's own UI/admin, if exposed at all, is restricted to EchoVet operations staff and treated as a break-glass path with its own audit.

Open item for Phase 0: verify how OpenVPM's API authenticates and whether acting-user attribution is natively supported. If not, this is a candidate upstream contribution (§6.2 option 2).

## 9. AI Policy

AI is allowed as workflow assistance, not autonomous veterinary judgment.

**Canonical write-gating rule (referenced everywhere else as "§9 gating"):**

> No AI output is written to any clinical, financial, or compliance record without explicit acceptance by an authorized user in that session. Acceptance, rejection, and edits are logged with user, time, feature, model/provider, and target record reference. Controlled-substance-related suggestions additionally require a second explicit confirmation.

Supporting rules:

- AI output is always presented as a draft or suggestion, visually distinct from accepted record content.
- Dosing suggestions must cite inputs: species, weight, route, concentration, and dose range.
- AI audit logs capture metadata only; avoid storing raw transcripts or full clinical notes in EchoVet-owned audit tables unless a documented retention/security requirement exists.

## 10. State Overlay Model

The compliance engine represents state rules as data, not scattered conditionals.

Every rule value uses an explicit tri-state (or typed value plus status) so "unknown" is machine-enforceable:

```json
{
  "jurisdiction": "US-DEFAULT",
  "version": "2026-07-06",
  "rules": {
    "record_retention_years":              { "status": "known",   "value": 5,    "source": "conservative default" },
    "client_record_copy_deadline_days":    { "status": "unknown", "value": null, "source": null },
    "vcpr_requires_recent_physical_exam":  { "status": "known",   "value": true, "source": "federal ELDU baseline" },
    "telemedicine_can_establish_vcpr":     { "status": "unknown", "value": null, "source": null },
    "controlled_substance_log_retention_years": { "status": "known", "value": 2, "source": "DEA baseline" },
    "pdmp_reporting_required":             { "status": "unknown", "value": null, "source": null },
    "prescription_label_requirements":     { "status": "unknown", "value": null, "source": null },
    "rabies_certificate_requirements":     { "status": "unknown", "value": null, "source": null }
  }
}
```

Enforcement:

- `status` is one of `known`, `unknown`, `not_applicable`. There is no free-text "state_specific" value.
- **Fail closed:** any high-risk action (telemedicine prescribing, controlled-substance workflows, record destruction) that depends on a rule with `status: "unknown"` is blocked, not defaulted.
- Overlays are versioned, source-cited per rule, and reviewable. Changing an overlay is an audited event.

## 11. Developer Standards

Every implementation plan must include:

- OpenVPM boundary analysis
- AGPL impact check
- data ownership tags
- state overlay impact
- §9 gating analysis if AI is involved
- controlled-substance impact statement if medications are involved (in MVP: confirm the feature does not silently extend into CS territory)
- test plan using real or seeded OpenVPM data

## 12. Migration Strategy

Migration is the make-or-break adoption feature for a clinic switching PIMS, and it is a Phase A deliverable, not an afterthought.

- **Sources, in priority order:** generic CSV export first (works for any system that can export), then targeted mappers for the most common incumbents encountered in pilots (likely candidates: Avimark, Cornerstone, ezyVet, Shepherd — confirm against pilot clinic reality).
- **Scope of import:** clients, patients, appointments (future), vaccination history, medical record documents/PDFs, current medications, and open balances. Full historical SOAP text is imported as attached documents where structured import is impossible — never silently dropped.
- **Fidelity promise:** every source row is either imported, transformed-with-note, or listed in a reconciliation report with a reason. The clinic signs off on the reconciliation report before go-live (§3, readiness item 5).
- **Dry-run first:** every migration runs against staging with the clinic reviewing results before the production cutover.
- All imports write through OpenVPM's API where possible; direct-DB import scripts require explicit approval as operational scripts (§6.2) and a post-import API-level validation pass.

## 13. Risk Register

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| R1 | OpenVPM API is incomplete for a Phase A write path | Blocks core workflow | Phase 0 API map classifies every required capability; §6.2 decision process; budget for upstream contributions |
| R2 | OpenVPM project stalls or changes direction (single-maintainer risk) | Foundation erodes | Pin versions; keep upgrade playbook; boundary discipline means a maintained fork remains a last-resort option (published under AGPL) |
| R3 | AGPL boundary violated accidentally (code copied, core patched) | License exposure for proprietary layer | Boundary check in CI; repo layout separation; counsel review before launch |
| R4 | Publishing AGPL changes (§6.2 option 3) leaks differentiators | Competitive loss | Treat option 3 as requiring explicit business sign-off |
| R5 | State overlay contains a wrong or stale rule | Compliance exposure for clinic | Source citation per rule; versioning; fail-closed on unknown; periodic review cadence per state |
| R6 | Migration fidelity fails at pilot | Adoption failure | Dry-run + reconciliation sign-off before cutover; rollback path (§3 item 8) |
| R7 | Internet outage during clinic hours | Clinic cannot work | Uptime targets, status page, documented paper fallback (§7.3); evaluate read-only emergency cache post-MVP |
| R8 | Clinic attaches human PHI (occupational exposure, owner records) | Unexpected HIPAA-adjacent exposure | Regulated-grade security defaults (§5.2); counsel guidance in customer terms |
| R9 | AI suggestion accepted without adequate review causes clinical error | Patient harm, liability | §9 gating, draft styling, dosing-input citation, CS double-confirmation, audit trail |

## 14. Sources To Re-check During Implementation

- OpenVPM GitHub repository and license: https://github.com/evangauer/openvpm
- OpenVPM product site and API positioning: https://openvpm.com/
- AVMA Principles of Veterinary Medical Ethics: https://www.avma.org/resources-tools/avma-policies/principles-veterinary-medical-ethics-avma
- FDA VCPR and telemedicine FAQ: https://www.fda.gov/animal-veterinary/product-safety-information/veterinarian-client-patient-relationships-prescribingdispensing-animal-drugs-and-telemedicine
- DEA controlled-substance and EPCS materials: https://www.deadiversion.usdoj.gov/ecomm/ecomm.html
- HHS HIPAA covered entity overview: https://www.hhs.gov/hipaa/for-professionals/covered-entities/index.html

---

*Next review: after OpenVPM source is cloned into this repo, after the Phase 0 API map exists, and before the first implementation plan.*
