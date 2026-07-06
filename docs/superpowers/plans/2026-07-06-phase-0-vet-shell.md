# EchoVetEHR Phase 0 Vet Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first usable EchoVetEHR foundation: stock OpenVPM checkout, EchoEHR-inspired veterinary dashboard shell, and boundary checks that keep OpenVPM unmodified.

**Architecture:** OpenVPM lives in `openvpm/` as a stock checkout. EchoVetEHR code lives in separate `frontend/`, `api-server/`, `services/`, and `scripts/` paths. The first UI uses seeded dashboard data only inside EchoVet-owned code and marks OpenVPM integration as pending until the API map is complete.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Vitest, Testing Library, lucide-react, Node scripts.

---

## PDD Compliance

- **Entity owner:** `[ECHOVET]` for the initial dashboard metadata and boundary status; `[OPENVPM]` reserved for future canonical client/patient/record writes.
- **PDD sections consulted:** §4 License And OpenVPM Boundary, §5 System Architecture, §6 Data Ownership Map, §7 AI Policy, §8 State Overlay Model.
- **Boundary rules consulted:** Rule 0 (Do Not Modify OpenVPM Core), Rule 1 (AGPLv3 Impact Check), Rule 4 (Data Ownership Tags), Rule 5 (AI Writes Are Gated).
- **State overlay impact:** records, VCPR, prescribing, controlled substances.
- **Justification:** The first build slice creates only separate EchoVetEHR code and treats OpenVPM as stock system of record with no core modifications.

## Veterinary Compliance

- **Jurisdiction model:** U.S. baseline + state overlay.
- **Overlay required:** yes for VCPR, prescribing, controlled-substance, and record-release indicators shown in the shell.
- **Affected rules:** records, VCPR, prescribing, controlled substances, payments, privacy.
- **Fail-closed behavior:** high-risk workflow cards show blocked/pending states until OpenVPM API mapping and overlay configuration exist.
- **Audit trail:** first slice displays audit posture and creates no medical-record writes.

---

### Task 1: Stock OpenVPM Checkout

**Files:**
- Create: `openvpm/` by cloning `https://github.com/evangauer/openvpm.git`
- Create: `docs/openvpm-source-notes.md`

- [ ] **Step 1: Clone OpenVPM**

Run:

```bash
git clone https://github.com/evangauer/openvpm.git openvpm
```

Expected: `openvpm/.git` exists and `git -C openvpm status --short` is empty.

- [ ] **Step 2: Capture source notes**

Create `docs/openvpm-source-notes.md` with the remote URL, checked-out commit, branch, license file path, and a statement that no OpenVPM source modifications are allowed.

- [ ] **Step 3: Verify boundary**

Run:

```bash
git -C openvpm status --short
```

Expected: no output.

### Task 2: Frontend Tests First

**Files:**
- Create: `frontend/src/lib/dashboardData.test.ts`
- Create: `frontend/src/lib/dashboardData.ts`

- [ ] **Step 1: Write failing tests**

Test behaviors:

- dashboard summary includes `OpenVPM stock` boundary status
- whiteboard lanes include checked-in, roomed, with-doctor, and checkout
- high-risk compliance items include VCPR and controlled substances
- no dashboard item claims OpenVPM is modified

Run:

```bash
cd frontend && npm test -- dashboardData.test.ts
```

Expected before implementation: fail because `dashboardData.ts` does not exist.

- [ ] **Step 2: Implement data model**

Create typed dashboard data in `frontend/src/lib/dashboardData.ts` with veterinary roles, whiteboard lanes, compliance cards, and phase progress.

- [ ] **Step 3: Verify tests pass**

Run:

```bash
cd frontend && npm test -- dashboardData.test.ts
```

Expected: all dashboard data tests pass.

### Task 3: EchoVet Frontend Shell

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/src/app/layout.tsx`
- Create: `frontend/src/app/page.tsx`
- Create: `frontend/src/app/globals.css`
- Create: `frontend/src/components/EchoVetDashboard.tsx`
- Create: `frontend/src/components/ui/card.tsx`
- Create: `frontend/src/components/ui/badge.tsx`
- Create: `frontend/src/lib/utils.ts`

- [ ] **Step 1: Scaffold minimal Next app**

Use Next.js, React, Tailwind, lucide-react, Vitest, and Testing Library. Keep the UI EchoEHR-inspired: off-white canvas, ink text, teal primary, gold accent, compact command-center layout, rail colors, and dense cards.

- [ ] **Step 2: Render veterinary dashboard**

The dashboard must show:

- OpenVPM stock boundary status
- clinic whiteboard lanes
- client/patient search surface
- VCPR and controlled-substance risk cards
- inventory and invoice cards
- AI gated-draft posture
- Phase 0 roadmap progress

- [ ] **Step 3: Build**

Run:

```bash
cd frontend && npm run build
```

Expected: Next.js build exits 0.

### Task 4: Boundary Check Script

**Files:**
- Create: `scripts/check-openvpm-boundary.sh`

- [ ] **Step 1: Implement script**

Script runs `git -C openvpm status --short` and exits non-zero if any OpenVPM files are modified.

- [ ] **Step 2: Verify script**

Run:

```bash
./scripts/check-openvpm-boundary.sh
```

Expected: exits 0 and reports stock OpenVPM is clean.

### Task 5: Final Verification

Run:

```bash
cd frontend && npm test
cd frontend && npm run build
./scripts/check-openvpm-boundary.sh
```

Expected: tests pass, build exits 0, and OpenVPM boundary check exits 0.
