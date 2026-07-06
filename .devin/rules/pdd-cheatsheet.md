# EchoVetEHR - PDD And Boundary Cheat Sheet

## Product

EchoVetEHR is a veterinary EHR/PIMS product built around stock OpenVPM. It is not a human EHR and does not target ONC certification.

## Prime Rule

**Do not modify OpenVPM core.** Build beside it through APIs, webhooks, configuration, deployment automation, and separate EchoVetEHR services.

## License Boundary

- OpenVPM is AGPLv3.
- If we modify OpenVPM and host it for users, assume source-sharing obligations may apply.
- Default architecture: no OpenVPM modifications.
- Proprietary value lives in managed hosting, migration, compliance overlays, AI workflows, analytics, support, templates, and separate services.

## Data Tags

- `[OPENVPM]` - canonical data in OpenVPM
- `[ECHOVET]` - canonical data in EchoVetEHR services
- `[BOTH]` - OpenVPM canonical data plus EchoVet workflow/cache/audit metadata

## Compliance Model

- U.S. veterinary baseline
- state-configurable overlays
- no ONC certification claim
- no default HIPAA-required claim for ordinary animal records
- VCPR required before prescribing workflows
- controlled-substance workflows require immutable logs
- AI suggestions require explicit acceptance before write

## Stop-And-Ask Triggers

Stop before:

- editing OpenVPM source
- creating a private OpenVPM fork
- direct database writes for normal workflows
- storing canonical medical records outside OpenVPM
- silent AI writes
- prescribing without VCPR/state checks
- controlled-substance workflows without append-only logs
- claiming ONC certification or routine HIPAA requirement

## Required Plan Blocks

```md
## PDD Compliance
- Entity owner:
- PDD sections consulted:
- Boundary rules consulted:
- State overlay impact:
- Justification:

## Veterinary Compliance
- Jurisdiction model:
- Overlay required:
- Affected rules:
- Fail-closed behavior:
- Audit trail:
```
