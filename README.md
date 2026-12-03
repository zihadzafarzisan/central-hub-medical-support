# ShasthoSetu — Healthcare Within Everyone's Reach

**Bridging People, Technology and Healthcare — No smartphone required. No community left behind.**

[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](./LICENSE)
[![Category](https://img.shields.io/badge/Category-2.2%20Medical%20%26%20Healthcare-0f766e.svg)](#overview)
[![UN SDG](https://img.shields.io/badge/UN%20SDG-3.8%20Universal%20Health%20Coverage-2563eb.svg)](#un-sdg-alignment)
[![Phase](https://img.shields.io/badge/Aethermind%202026-Round%201%20(Static%20Mockup%20%26%20Docs)-d97706.svg)](#round-1-compliance-notice)

---

## Round 1 Compliance Notice

Per Sections 3.2 and 5.3 of the **Aethermind 2026 Official Rulebook**, prior to **December 11, 2026 at 12:00 PM**, this public repository contains **strictly documentation and the static Round 1 frontend UI mockup** using clearly labeled simulated data. **No backend logic, database schemas, external API integrations, or AI/ML implementations** are written or committed before the Round 3 build window opens (December 11–20, 2026).

---

## Round 1 Preliminary Submission Links (Due Dec 5, 2026)

| Deliverable | Requirement | Link |
| :--- | :--- | :--- |
| **Lean Canvas / Pitch Deck** | Google Drive PDF (max 7 slides, public view) | `[TBD — Add Google Drive PDF Link]` |
| **3-Minute Video Pitch** | Public / Unlisted YouTube (max 3:00, Section 3.3 format) | `[TBD — Add YouTube Video Link]` |
| **Static Frontend Prototype** | Public deployed URL (Vercel / Netlify / GitHub Pages) | `[TBD — Add Deployed Prototype URL]` |
| **Public GitHub Repository** | Created >= Nov 25, 2026, MIT Licensed | [central-hub-medical-support](https://github.com/zihadzafarzisan/central-hub-medical-support) |

---

## Overview

In Bangladesh, timely healthcare is blocked by fragmented providers, opaque treatment costs, Dhaka-heavy specialist concentration, and a digital divide that excludes millions without smartphones or digital literacy.

**ShasthoSetu** is an **agent-based, centralized intelligent healthcare ecosystem** connecting patients, trained community healthcare agents, doctors, hospitals, pharmacies, diagnostic centers, ambulance operators, NGOs, and public health authorities.

### Core Innovations
- **bKash-Inspired Community Healthcare Agent Network:** Verified local agents serve as physical access points so non-smartphone and rural users can register, locate doctors/medicines/ICUs, book care, and receive printed or SMS confirmations. *Agents strictly facilitate navigation—never diagnosing or prescribing.*
- **Intelligent Healthcare Coordination Engine:** Unifies doctors, hospitals/ICUs, pharmacies, diagnostics, ambulances, and subsidized aid via constraint-based filtering and multi-objective optimization (clinical suitability & urgency as hard constraints; cost, distance, and wait time optimized across medically appropriate options):
  - **Emergency Mode:** Simultaneous emergency medical connectivity, categorized ambulance discovery (Basic / Oxygen / ALS / ICU + prominent `999` access), and real-time hospital bed/ICU/CCU/NICU/ventilator status (distinguishing vacant vs. free/subsidized beds).
  - **Affordable Care Pathway Mode:** Budget-aware coordination matching doctors, diagnostic test price comparisons, nearby pharmacy medicine stock, and eligible free/subsidized government or NGO welfare programs.
- **Centralized Patient Database & Unique Shastho ID (Digital Health Passport):** Every patient (via self-registration or community agent) receives a randomly generated, **NID-independent Shastho ID** (`SHS-XXXX-XXXX`) with an optional printed QR card, eliminating repeated registration across participating providers. A strict **Authorization & Consent Gate** ensures knowing a Shastho ID alone never unlocks medical records, while enabling authorized doctor clinical review, scoped agent returning-patient assistance, duplicate diagnostic test prevention, and referral continuity tracking.
- **Nearest Medicine Shop & 9-Point Medication Safety Screening:** Combines real-time nearby pharmacy discovery (manual search or prescription upload/OCR preview, sortable by stock, price, distance, availability & DGDA verification) with structured 9-point eligibility and safety screening (prescription requirement, known allergies, age restrictions, drug interactions, existing conditions, pregnancy considerations, generic alternatives, expiry date, and pharmacy verification) synced with the patient's Shastho ID profile. Strictly relies on a verified medication reference database and licensed pharmacist/physician review — never independently authorizing medication use, recommending dosage changes, or auto-substituting prescribed medicines — while blocking expired batches and unverified sellers.
- **Community Disease Surveillance (SDG 3.d):** Anonymized, aggregated symptom cluster detection and regional heatmaps for early public health alerts.

---

## UN SDG Alignment

- **Primary — UN SDG Target 3.8 (Universal Health Coverage):**
  - **3.8.1 (Essential Health Services Coverage):** Assisted community-agent onboarding, doctor/specialist discovery, essential medicine availability, and faster emergency ICU/ambulance coordination.
  - **3.8.2 (Financial Risk Protection):** Transparent consultation/diagnostic/medicine price comparisons, affordable pathway optimization, and free/subsidized care matching.
- **Secondary — UN SDG Target 3.d (Early Warning & Health Risk Management):** Anonymized community-level disease surveillance and outbreak alerting.

---

## Sustainable Business Model

ShasthoSetu operates as a **social enterprise** keeping emergency discovery and essential healthcare information free or subsidized:
- Low, transparent assisted booking and telemedicine facilitation fees (shared sustainably with local agents).
- Institutional SaaS subscriptions for pharmacies, clinics, diagnostic centers, hospitals, and ambulance operators.
- Government, NGO, and CSR partnerships for rural agent onboarding and anonymized public health surveillance.
- **Zero referral commissions** that could incentivize unnecessary or expensive treatment.

---

## Repository Structure

```text
.
├── LICENSE                          # MIT Open-Source License (Rule 7.1)
├── README.md                        # Repository overview, submission links & AI disclosures
├── research/
│   └── shasthosetu-concept.md       # Complete 18-section ShasthoSetu concept & architecture doc
└── round-1/
    ├── README.md                    # Detailed Round 1 submission overview & architecture plan
    ├── buildplan.md                 # Round 1 execution plan & Feature Implementation Tracker
    ├── checklist.md                 # Round 1 master compliance & submission checklist
    └── frontend/                    # Static Vite + React + TypeScript + Tailwind UI prototype (11 views)
```

---

## Planned Technology Stack (Round 3 Build: Dec 11–20, 2026)

- **Frontend:** Next.js / React, Tailwind CSS, Leaflet + OpenStreetMap, Recharts *(Round 1 contains static UI mockup only)*
- **Backend & Realtime:** Python FastAPI, WebSockets / Supabase Realtime *(Dec 11–20 only)*
- **Database & Auth:** PostgreSQL / Supabase with Role-Based Access Control *(Dec 11–20 only)*
- **Coordination & AI:** Google OR-Tools, NetworkX, Python ML anomaly detection, PaddleOCR / Tesseract *(Dec 11–20 only)*

---

## AI Tools, External APIs & Open-Source Disclosures (Rule 7.2)

Per Section 7.2 of the Aethermind 2026 Official Rulebook, all AI tools, open-source software, and external resources used in this repository are disclosed transparently below:

| Category | Tool / Library | Purpose |
| :--- | :--- | :--- |
| **AI Assistant** | Antigravity (Google DeepMind) | Documentation structuring, Round 1 build planning, and static UI prototyping assistance |
| **Frontend Stack (Round 1)** | Vite, React, TypeScript, Tailwind CSS, Lucide React, Recharts | Static Round 1 frontend prototype (11 views, simulated local data) |
| **Deck & Video Tools** | `[TBD — e.g., PowerPoint, OBS Studio]` | 7-slide Round 1 pitch deck & 3-minute YouTube video |
| **AI-Generated Media** | `[None — any fully AI-generated image/video will be explicitly labeled/watermarked]` | Compliance with Section 7.2 |

---

## License

This project is open-source under the [MIT License](./LICENSE). All intellectual property remains 100% owned by the team.
