# EchoVetEHR - Veterinary Compliance Rules

## Core Principle

EchoVetEHR follows a U.S. veterinary baseline with state-configurable overlays. Do not treat veterinary software as ONC-certified human EHR software, and do not treat it as compliance-free.

## Hard Rules

### Rule 1 - No ONC Claim

EchoVetEHR does not target ONC certification. Do not market, design, or document features as ONC-certified workflows.

### Rule 2 - HIPAA Is Not The Default Claim

Ordinary animal medical records are not human PHI by default. Do not claim HIPAA is required for routine veterinary records. Use strong privacy/security controls anyway.

### Rule 3 - State Overlay Required For High-Risk Workflows

Before implementing or changing any of these workflows, check the state overlay model:

- medical record retention
- client record access/copy requests
- VCPR establishment
- telemedicine
- prescribing/refills
- controlled substances
- PDMP reporting
- rabies certificates
- euthanasia/cremation documentation

If the overlay is unknown for a high-risk action, fail closed or require admin/legal configuration before enabling the action.

### Rule 4 - VCPR Before Prescribing

Prescription workflows must verify and record VCPR status before allowing a prescription or refill workflow to proceed.

Minimum VCPR metadata:

- jurisdiction
- veterinarian
- client
- patient
- date established
- basis for relationship
- last exam or premises visit if applicable
- telemedicine status

### Rule 5 - Controlled Substances Need Immutable Logs

Controlled-substance workflows require append-only audit logs. Corrections must be new entries, not silent edits.

Minimum log fields:

- event type
- timestamp
- user
- location
- patient
- client
- drug
- strength/concentration
- quantity
- lot/batch if applicable
- inventory balance after event when available
- reason/correction reference if applicable

### Rule 6 - AI Is Suggestion Only

AI can help draft or summarize, but a licensed professional or authorized staff member must accept, edit, or reject output before it affects a medical record, prescription, invoice, or controlled-substance event.

### Rule 7 - Client Data Privacy

Client personal data must be protected with role-based access, audit trails, encryption in transit, secure backups, and export/delete workflows appropriate to applicable law and contract terms.

## Required Plan Section

Every compliance-sensitive plan must include:

```md
## Veterinary Compliance

- **Jurisdiction model:** U.S. baseline + state overlay
- **Overlay required:** yes/no
- **Affected rules:** records | VCPR | telemedicine | prescribing | controlled substances | payments | privacy
- **Fail-closed behavior:** describe what happens if the overlay is missing
- **Audit trail:** describe what is logged
```
