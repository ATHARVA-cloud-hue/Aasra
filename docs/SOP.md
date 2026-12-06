# Aasra — Standard Operating Procedure (SOP)

**Version 1.0 · Owner: Operations · Review cycle: quarterly**

This SOP describes how Aasra runs a succession-claim case from the moment a
grieving family arrives to the moment the money reaches them. It is written
from the live product flow (intake → documents → heirs → lost money → case →
lawyer → payout) and is the single reference for anyone handling a case.

> Aasra is a technology and service platform, **not a law firm**. A licensed
> advocate makes every legal decision. Aasra never holds a family's money and
> never asks for a password, PIN or OTP.

---

## 1. Purpose and scope

- **Purpose:** deliver a consistent, safe, high-success claim experience for
  the heirs of a deceased person, and protect the trust the brand depends on.
- **Scope:** every post-death asset claim handled through aasra.app, plus the
  partner (B2B) and plan-ahead cases that use the same pipeline.
- **Out of scope:** giving legal advice (only empanelled advocates do this),
  holding client funds, and anything that would require a password/PIN/OTP.

---

## 2. Service in one line

For families in India, Aasra helps the rightful heirs claim a deceased
person's bank accounts, insurance, EPF, shares, business and property —
guided step by step, with specialists who know how each institution works and
a lawyer for anything legal. Target success rate: **98% of claimable assets
recovered.**

---

## 3. Roles and responsibilities

| Role | Owns |
|---|---|
| **Case specialist** | The family relationship end-to-end: intake, documents, portal searches, checklist, status, WhatsApp support. |
| **Empanelled advocate** | Every legal decision, document certification, succession/legal-heir certificate, probate, and filing. |
| **Compliance & security lead** | DPDP compliance, data access, audit logs, breach response, grievance handling. |
| **Technology** | Platform, OCR/AI, portal and DigiLocker integrations, encryption, uptime. |
| **Partnerships** | CA, hospital, HR, insurer and bank referral channels. |

**Separation of duties:** the specialist prepares and guides; the advocate
decides and certifies; the family signs; the institution verifies and pays
the heir. No single person can move an asset alone.

---

## 4. Case lifecycle (the core SOP)

### Stage 0 — Arrival and triage
1. Family arrives (search, referral, or partner). Show the free recovery
   estimate first; never gate help behind payment.
2. Confirm it is a post-death claim and capture the primary contact.
3. Open a case record; everything from here is logged.

### Stage 1 — Intake (the 9 questions)
1. Collect: deceased's name, date/place of death, immediate family, known
   accounts, faith, will status, mother living, assets outside India,
   business, and (optional) employment, salary, and property state.
2. Answers auto-save; the family may stop and resume at any time.
3. **Check:** no field is mandatory except what the law needs; never pressure.

### Stage 2 — Documents (OCR)
1. Family photographs any document (passbook, policy, ID). The app reads it
   and fills the form; no manual typing required.
2. **Preferred:** pull government-issued documents via **DigiLocker** so they
   arrive verified and tamper-proof.
3. **Check:** mask Aadhaar/PAN to last digits; store the full value encrypted;
   unlock only to fill a specific, family-approved form; log every access.

### Stage 3 — Recovery estimate
1. Generate the estimate from statutory formulas; show the source beside every
   figure. Mark it clearly as an estimate, never a confirmed balance.
2. **Check:** no figure is presented as guaranteed.

### Stage 4 — Heirs (faith-aware)
1. Apply the correct succession law (Hindu / Indian Succession Act, etc.) to
   list the rightful heirs and the documents each institution will require.
2. **Check:** the advocate confirms heirship before anything is filed.

### Stage 5 — Find lost money (portals)
1. Guide the family through the six official portals — **RBI UDGAM, IEPF,
   EPFO, IRDAI, MCA, Udyam** — plus the correct **state land-record portal**.
2. The family runs each search themselves in their own browser; Aasra opens
   the right page and explains what to look for.
3. **Check (non-negotiable):** never request a password, PIN or OTP; never
   search "on their behalf" using their credentials.

### Stage 6 — Plan selection and payment
1. Present fixed, upfront fees: **₹999** (checklist + forms), **₹4,999**
   (specialist + lawyer review), **₹17,999** (lawyer leads the case). Lawyer
   and court fees are separate and shown before anyone pays.
2. Payment runs through the provider (Razorpay); Aasra never holds the money.
3. **Check:** no percentage of the family's recovery is ever taken.

### Stage 7 — Execution (advocate-led)
1. Advocate prepares and certifies documents; the family signs and submits;
   each institution verifies independently.
2. Specialist tracks every institution's status and chases open items.
3. **Check:** every filing has a named advocate and a logged approval.

### Stage 8 — Payout and close
1. Funds move **directly from the institution to the heir's own verified
   account**; shares to the heir's demat; property mutated at the registry.
2. Confirm receipt with the family, record the outcome, and close the case.
3. **Check:** documents auto-deleted ~90 days after close unless the family
   asks to keep them.

---

## 5. Data security and privacy SOP

- Never collect passwords, PINs or OTPs.
- Prefer DigiLocker; mask Aadhaar/PAN; encrypt at rest and in transit.
- Role-based access; each family's data isolated to their own case; every
  access carries a logged reason.
- DPDP compliance: notice, consent, purpose limitation, breach reporting, and
  a named grievance officer.
- Auto-delete documents ~90 days after a case closes.
- Aasra is never a payee; money never routes through Aasra.

---

## 6. Quality control and the 98% success target

- **Verify at source:** banks, registrars and the advocate each verify
  documents independently — Aasra never self-certifies.
- **Lawyer sign-off** on every legal step.
- **Per-institution checklist** closed before a case is marked done.
- Track per case: cycle time, institutions cleared, amount recovered,
  success rate. Review misses weekly and feed the fix back into the playbook.
- The institutional know-how captured from each case (how a given bank or
  office actually behaves) is the asset that drives the 98% rate — record it.

> **Note for launch:** the 98% figure must be backed by real closed-case data
> before it is used in public marketing. Until then it is shown as a demo
> figure, consistent with the site's demo disclaimer.

---

## 7. Communication SOP

- Tone: calm, plain language, no jargon; the family is grieving.
- Channels: in-app guidance, 24/7 assistant for plain-language answers, and a
  real person on WhatsApp for anything human.
- Always explain the next step and what it will cost before it happens.
- Never over-promise an amount or a timeline.

---

## 8. Escalation and exceptions

- **Complex estates** (NRI, business, multi-property, disputes): route to a
  senior advocate; offer the premium concierge package.
- **Suspected fraud / wrong claimant:** stop, flag to the compliance lead;
  rely on source verification and heir proof — do not proceed on documents
  alone.
- **Family distress / crisis:** pause the process, prioritise the person,
  involve a human immediately.

---

## 9. Partners and referrals

- CAs, hospital desks, HR teams and insurers refer families into the same
  pipeline; partner cases are billed per claim (₹500–1,500) and never charge
  the family extra.
- Each partner case is tagged to its source for reporting.

---

## 10. Records and review

- Every case keeps: intake answers, documents used, approvals, filings,
  outcome, and amount recovered — all access-logged.
- Operations reviews metrics quarterly and updates this SOP; version and date
  every change at the top of this file.
