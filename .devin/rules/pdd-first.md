# EchoVetEHR - PDD-First Rule

## Core Principle

`PDD-EchoVetEHR-v0.2.md` and `.devin/rules/openvpm-boundary.md` are the architectural contract for this project. They must be consulted before planning or writing code that touches data, services, auth, AI, OpenVPM integration, veterinary records, prescribing, controlled substances, telemedicine, payments, or compliance overlays.

## Hard Rules

### 1. Read the PDD first

Before changing any feature that touches records, workflow, integrations, AI, or compliance, read:

- `PDD-EchoVetEHR-v0.2.md`
- `.devin/rules/openvpm-boundary.md`
- `.devin/rules/veterinary-compliance.md`

### 2. Every plan needs a PDD compliance block

Use this format:

```md
## PDD Compliance

- **Entity owner:** [OPENVPM] | [ECHOVET] | [BOTH]
- **PDD sections consulted:** §6 License And OpenVPM Boundary, §8 Data Ownership Map, plus feature sections
- **Boundary rules consulted:** Rule N
- **State overlay impact:** none | records | VCPR | telemedicine | prescribing | controlled substances
- **Justification:** one sentence explaining why this approach matches the PDD.
```

### 3. Stop-and-ask triggers

Stop and ask before proceeding if a task appears to require:

- modifying OpenVPM source files
- maintaining a private OpenVPM fork
- bypassing OpenVPM APIs for normal application writes
- storing canonical veterinary records outside OpenVPM
- silently writing AI output to medical records
- allowing prescribing without VCPR/state-overlay checks
- controlled-substance workflows without immutable audit logs
- marketing the product as ONC-certified or HIPAA-required for ordinary veterinary records

### 4. Keep docs synchronized

When adding a new data entity or compliance-sensitive workflow, update:

- `PDD-EchoVetEHR-v0.2.md` §8 Data Ownership Map
- `.devin/rules/pdd-cheatsheet.md`
- relevant implementation docs

## Soft Guidelines

- Prefer source-cited compliance overlays over hardcoded assumptions.
- Prefer upstream OpenVPM contributions over private patches.
- Keep EchoVetEHR proprietary services separate from AGPL-covered OpenVPM code.
