# EchoVetEHR Project Design Document (PDD)

**Version:** 0.1  
**Date:** July 6, 2026  
**Product:** EchoVetEHR  
**Project:** Veterinary EHR/PIMS experience built around stock OpenVPM without modifying OpenVPM core  
**Compliance posture:** U.S. veterinary baseline with state-configurable overlays  

---

## 1. Executive Summary

EchoVetEHR is a modern veterinary EHR/PIMS experience built on top of OpenVPM, a free, open-source, API-first veterinary practice management system. The product goal is to give veterinary clinics a fast, AI-ready, compliance-aware workflow without locking clinics into closed data formats or proprietary integration gates.

EchoVetEHR is not a human EHR and does not target ONC certification. Veterinary records are governed primarily by state veterinary practice acts, state board rules, VCPR requirements, controlled-substance rules, consumer privacy rules, and contractual/security expectations. EchoVetEHR will treat those requirements as configurable overlays rather than hardcoding one state's rules into the product.

The key architectural decision is this:

> **EchoVetEHR does not modify OpenVPM core.**

OpenVPM remains the open-source system of record. EchoVetEHR proprietary value lives beside it: managed hosting, backups, monitoring, state compliance overlays, onboarding, migration, premium workflow templates, AI review layers, analytics, support, and separate services that communicate with OpenVPM through public APIs.

## 2. Product Differentiation

The veterinary PIMS market is dominated by closed systems that emphasize cloud access, scheduling, EMR, inventory, client communications, billing, and diagnostics integrations. EchoVetEHR should not compete as "another cloud PIMS." Its wedge is openness plus operational polish.

Core positioning:

- **Open foundation:** OpenVPM is open source and inspectable.
- **Data ownership:** clinics can export data and avoid vendor lock-in.
- **API-first workflows:** integrations and AI tools work through documented APIs instead of fragile workarounds.
- **AI-ready by design:** AI suggestions are gated, auditable, and never silently written.
- **Compliance overlays:** federal baseline plus per-state veterinary rules for records, VCPR, telemedicine, prescribing, and controlled substances.
- **Managed cloud without lock-in:** clinics can use EchoVetEHR hosting/support while retaining the ability to move.

Suggested market statement:

> EchoVetEHR is the open, AI-ready veterinary EHR for clinics that want modern workflows, state-aware compliance, and control of their data without vendor lock-in.

## 3. Regulatory And Compliance Posture

### 3.1 Not A Human EHR

EchoVetEHR does not target ONC Health IT Certification. ONC certification, information-blocking rules, USCDI certification criteria, and CMS Promoting Interoperability requirements are designed for human health IT, not routine veterinary practice management software.

EchoVetEHR may still adopt human-health-grade engineering practices where useful: role-based access, audit trails, encryption, exportability, backup/restore, change logs, and strong authentication.

### 3.2 HIPAA

Animal medical records are generally not protected health information under HIPAA because HIPAA protects individually identifiable human health information handled by covered entities and business associates. EchoVetEHR should not market itself as "HIPAA required" for ordinary animal records.

However, EchoVetEHR may process client personal information, payment information, staff data, and, in edge cases, human PHI if a clinic attaches human medical documents or occupational exposure records. The product therefore uses security defaults similar to regulated health software.

### 3.3 Veterinary Records

Veterinary medical record rules vary by state. EchoVetEHR will provide a U.S. baseline and state overlays for:

- record retention period
- record ownership language
- client access and copy request deadlines
- required record elements
- correction/amendment handling
- consent and authorization requirements
- radiograph/lab/document release rules
- veterinarian-client-patient relationship (VCPR) requirements
- telemedicine restrictions
- prescription/refill rules
- controlled-substance logging and inventory rules
- PDMP reporting requirements where applicable

### 3.4 VCPR And Telemedicine

VCPR handling is a product-level compliance feature. EchoVetEHR must track when a VCPR is established, who established it, the patient/client relationship, last exam or premises visit, jurisdiction, and whether telemedicine-only care is allowed for the workflow.

Federal VCPR requirements may apply to certain drug uses, including extra-label drug use and veterinary feed directives. State overlays must be able to override or narrow telemedicine behavior.

### 3.5 Controlled Substances

If EchoVetEHR supports controlled-substance prescribing, dispensing, administration, inventory, or wastage, it must include DEA-grade auditability:

- immutable log entries for dispense/administer/waste/return/count events
- user, timestamp, patient, client, drug, strength, quantity, lot, and location
- inventory reconciliation and discrepancy workflow
- role-gated corrections, never silent edits
- exportable logs for inspection
- state overlay for PDMP and record-retention rules

### 3.6 Payments And Consumer Privacy

EchoVetEHR should use hosted payment providers and avoid storing card data. Client personal information is subject to general U.S. privacy and consumer protection expectations and may trigger state privacy statutes depending on clinic size and jurisdiction.

## 4. License And OpenVPM Boundary

### 4.1 License Principle

OpenVPM is AGPLv3-licensed. AGPLv3 is compatible with an open-source product strategy, but it is not the same as a permissive license. If EchoVetEHR modifies OpenVPM and provides network access to users, those users may need to be offered the corresponding source code for the modified AGPL-covered work.

EchoVetEHR's business-safe default is:

> **Do not modify OpenVPM core. Build beside it through public APIs, configuration, deployment automation, and separate services.**

This document is not legal advice. Before commercial launch, counsel should review the actual architecture, repository layout, deployment topology, and customer license terms.

### 4.2 OpenVPM Modification Policy

Hard rule:

- No direct edits to OpenVPM source files for EchoVetEHR proprietary behavior.
- No private long-lived OpenVPM fork.
- No proprietary code copied into OpenVPM core.
- No database writes that bypass OpenVPM's application/API layer unless explicitly approved as an operational migration or repair script.

Allowed paths:

- Run stock OpenVPM.
- Configure stock OpenVPM using documented settings.
- Call OpenVPM public REST APIs.
- Subscribe to OpenVPM webhooks.
- Build separate EchoVetEHR services around OpenVPM.
- Contribute general improvements upstream to OpenVPM.
- Maintain deployment scripts and environment templates outside OpenVPM.

If a feature appears to require OpenVPM core changes, stop and choose one of:

1. implement it as a separate service using OpenVPM APIs
2. request or contribute an upstream OpenVPM change
3. make the feature explicitly open-source and publish the modified AGPL source
4. defer the feature

## 5. System Architecture

Initial target architecture:

```text
Clinic browser
  -> EchoVetEHR frontend / managed shell
  -> EchoVetEHR API and services
  -> OpenVPM public API / webhooks
  -> OpenVPM database and storage

Separate EchoVetEHR services:
  - state compliance overlay service
  - AI review and audit service
  - migration/import tooling
  - backups, monitoring, admin console
  - analytics and reporting
  - premium template/protocol library
```

Key invariants:

- OpenVPM is the veterinary PIMS system of record.
- EchoVetEHR does not modify OpenVPM core.
- EchoVetEHR services communicate through documented APIs and webhooks.
- AI suggestions require explicit veterinarian or authorized staff acceptance before any record write.
- Every record, prescription, payment, and controlled-substance workflow must identify data owner and jurisdiction.

## 6. Data Ownership Map

Every data entity must be tagged with one owner:

- `[OPENVPM]` lives in OpenVPM as the system of record.
- `[ECHOVET]` lives only in EchoVetEHR services.
- `[BOTH]` has canonical data in OpenVPM and derived/cache/workflow data in EchoVetEHR.

| Entity | Owner | Notes |
|---|---|---|
| Client demographics | `[OPENVPM]` | Read/write through OpenVPM API |
| Patient demographics/species/breed | `[OPENVPM]` | Read/write through OpenVPM API |
| Appointments | `[OPENVPM]` | Read/write through OpenVPM API |
| SOAP records | `[OPENVPM]` | AI may draft; accepted writes go through API |
| Vaccinations | `[OPENVPM]` | State overlay may affect certificates/reminders |
| Prescriptions | `[OPENVPM]` | VCPR and state prescribing checks in EchoVet before write |
| Invoices/payments | `[OPENVPM]` or `[BOTH]` | Hosted payment metadata may be EchoVet-owned |
| Inventory | `[OPENVPM]` | EchoVet may add analytics or reorder overlays |
| Controlled-substance logs | `[OPENVPM]` or `[BOTH]` | Must be immutable/exportable; final owner depends on OpenVPM capability |
| State compliance rules | `[ECHOVET]` | Versioned overlays by jurisdiction |
| AI prompts/templates | `[ECHOVET]` | No silent clinical writes |
| AI audit metadata | `[ECHOVET]` | Avoid raw clinical transcript storage unless explicitly required |
| Migration job logs | `[ECHOVET]` | Import/export status and source mapping |
| Managed hosting telemetry | `[ECHOVET]` | No client/patient content unless needed for support |

## 7. AI Policy

AI is allowed as workflow assistance, not autonomous veterinary judgment.

Rules:

- AI output is a draft or suggestion.
- Writes require explicit user acceptance.
- Dosing suggestions must cite inputs such as species, weight, route, concentration, and dose range.
- Controlled-substance suggestions require additional confirmation.
- AI audit logs capture metadata: user, time, feature, model/provider, accepted/rejected status, and target record reference.
- Avoid storing raw transcripts or full clinical notes in EchoVet-owned audit tables unless a documented retention/security requirement exists.

## 8. State Overlay Model

The compliance engine should represent state rules as data, not scattered conditionals.

Baseline overlay fields:

```json
{
  "jurisdiction": "US-DEFAULT",
  "record_retention_years": 5,
  "client_record_copy_deadline_days": null,
  "vcpr_requires_recent_physical_exam": true,
  "telemedicine_can_establish_vcpr": "state_specific",
  "controlled_substance_log_retention_years": 2,
  "pdmp_reporting_required": "state_specific",
  "prescription_label_requirements": "state_specific",
  "rabies_certificate_requirements": "state_specific"
}
```

State overlays must be versioned, source-cited, and reviewable. If a rule is unknown, the product should fail closed for high-risk actions such as telemedicine prescribing and controlled-substance dispensing.

## 9. Developer Standards

Every implementation plan must include:

- OpenVPM boundary analysis
- AGPL impact check
- data ownership tags
- state overlay impact
- AI write-gating analysis if AI is involved
- controlled-substance impact if medications are involved
- test plan using real or seeded OpenVPM data

## 10. Sources To Re-check During Implementation

- OpenVPM GitHub repository and license: https://github.com/evangauer/openvpm
- OpenVPM product site and API positioning: https://openvpm.com/
- AVMA Principles of Veterinary Medical Ethics: https://www.avma.org/resources-tools/avma-policies/principles-veterinary-medical-ethics-avma
- FDA VCPR and telemedicine FAQ: https://www.fda.gov/animal-veterinary/product-safety-information/veterinarian-client-patient-relationships-prescribingdispensing-animal-drugs-and-telemedicine
- DEA controlled-substance and EPCS materials: https://www.deadiversion.usdoj.gov/ecomm/ecomm.html
- HHS HIPAA covered entity overview: https://www.hhs.gov/hipaa/for-professionals/covered-entities/index.html

---

*Next review: after OpenVPM source is cloned into this repo and before the first implementation plan.*
