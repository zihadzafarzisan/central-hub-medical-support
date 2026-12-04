# ShasthoSetu — Round 1 Master Checklist

**Competition:** Aethermind 2026 National Innovation Challenge (BUCC)  
**Key Deadlines:**
- **Dec 4, 2026** — Free Team Registration Deadline
- **Dec 5, 2026** — Round 1 Preliminary Submission Deadline (All 4 Public Links)
- **Dec 9, 2026 (12:00 PM)** — Top 50 Announcement *(team roster locks; 48-hr first-come-first-confirmed Top 40 payment window opens)*
- **Dec 11, 2026 (12:00 PM)** — Earliest allowed time to write backend, DB, API, or AI/ML code

---

## 1. Repository & Governance Setup (Rules 3.2, 5.3, 7.1, 7.2)

- [x] Public GitHub repository created on or after **Nov 25, 2026** (`zihadzafarzisan/central-hub-medical-support`)
- [x] `main` set as default branch with active branch protection ruleset (blocks deletion & force pushes)
- [x] Open-source `MIT` [LICENSE](../LICENSE) added at repository root and detected by GitHub
- [x] [.gitignore](../.gitignore) added (excludes rulebook PDF, `node_modules/`, build outputs, `.env`)
- [x] Core concept documented in [research/shasthosetu-concept.md](../research/shasthosetu-concept.md)
- [x] Root [README.md](../README.md), [round-1/README.md](./README.md), and [round-1/buildplan.md](./buildplan.md) created
- [ ] Update Team Name & Member details in [round-1/README.md](./README.md)
- [x] Update **Section 7.2 AI & Open-Source Tool Disclosures** in root [README.md](../README.md) with exact frontend libraries, AI models, voice/image tools, and film production assets used
- [ ] Fill in remaining public submission links (Google Drive PDF & YouTube URL) and member names in [README.md](../README.md) and [round-1/README.md](./README.md) *(Live prototype `shasthosetumed.vercel.app` & Team `BRACU XYZ` added)*

---

## 2. Team Eligibility & Registration (Due Dec 4, 2026 — Free)

- [ ] Confirm **2–4 current undergraduate students** from recognized Bangladeshi universities (no Masters/graduate/diploma students)
- [ ] Confirm **at least 1 STEM student** on the team
- [ ] Confirm no team member is registered on another team
- [ ] Confirm every coding member has their own GitHub account (required for Round 3 commit verification)
- [ ] Confirm **at least 2 registered members** can attend Demo Day in person on **Dec 21, 2026** at BRAC University Merul Badda Campus
- [ ] Designate **Team Leader** and submit the official free **Team Registration Form** on or before **Dec 4, 2026**

---

## 3. Static Frontend Prototype (Due Dec 5, 2026 — Public Live URL)

> **Hard Rule (Section 5.3):** Strictly **static frontend UI mockup** with local simulated data only. **ZERO** backend servers, API routes, database schemas, external API calls, or AI/ML code before **Dec 11 at 12:00 PM**.

### Setup & Guardrails
- [x] Scaffold pure static frontend app (Vite + React + TypeScript + Tailwind CSS in `round-1/frontend/`)
- [x] Create `src/data/mockData.ts` with realistic simulated Bangladesh data (Dhaka/district hospitals, pharmacies, doctors, diagnostics, ambulances, NGO aid, surveillance stats)
- [x] Add persistent **"Round 1 Static UI Prototype — Simulated Data"** indicator
- [x] Add **English / বাংলা (Bangla)** language toggle on core UI
- [x] Add persistent **Emergency Mode** & **`999` National Hotline** quick-access in header
- [x] Include non-diagnostic facilitator disclaimer on agent/AI screens (*"Assists coordination — does not diagnose or prescribe"*)

### 7 Core Interactive Views + Features 1–5 (11 Total Views)
- [x] **1. Landing & Role Hub (`/`)** — Value proposition, role selector (*Community Agent*, *Shastho ID & Patient Database*, *Health Risk Triage*, *Regional Voice AI*, *Guidance Engine*, *Care Pathway*, *Emergency*, *Nearest Medicine Shop & Safety Screening*, *Provider*, *Public Health*)
- [x] **2. Community Healthcare Agent Portal (`/agent`)** — Assisted intake form (with informed consent), **Digital Health Passport QR Card** preview (privacy note: randomly generated NID-independent Shastho ID only), **Print / SMS Referral Slip** modal, and direct launch to Centralized Patient Database
- [x] **3. Affordable Care Pathway Coordinator (`/pathway`)** — Select need + location + BDT budget → unified recommendation (Doctor + Diagnostic comparison + Pharmacy stock + Free/Subsidized NGO aid) + **Estimated Savings (BDT)**
- [x] **4. Emergency Response Hub (`/emergency`)** — Prominent `999`, Hospital Bed/ICU/CCU/NICU/Ventilator availability (clearly separating *Vacant* vs. *Free/Subsidized*), categorized **Ambulance Finder** (*Basic / Oxygen / ALS / ICU* with ETA & fare), and Emergency Doctor connect preview
- [x] **5. Feature 5 — Nearest Medicine Shop, 9-Point Medication Safety Screening & Diagnostics (`/medicines`)** — Component A: manual search + prescription upload/OCR preview, nearby pharmacies sorted/filtered by stock, price, distance, availability & DGDA verification (flags & blocks expired batches and unverified sellers); Component B: 9-point eligibility & safety screening (Rx requirement, allergies, age restrictions, drug interactions, existing conditions, pregnancy considerations, generic alternatives, expiry date, pharmacy verification) synced with Shastho ID patient profile or custom profile, strictly relying on verified medication reference DB + licensed pharmacist/physician review (never independently authorizing use, recommending dosage changes, or auto-substituting prescribed medicines); plus Diagnostic test price/report-time comparison
- [x] **6. Provider Quick-Update Demo (`/provider`)** — Interactive local-state Hospital/Pharmacy/Ambulance updater (including pharmacy verification badges & medicine batch expiry status) that reflects live across Emergency, Medicine & Guidance views
- [x] **7. Disease Surveillance Dashboard (`/surveillance`)** — Anonymized regional symptom heatmap & trend chart (simulated Dengue spike alert) mapped to **SDG 3.d**
- [x] **8. Feature 1 — Health Risk Bar: Intelligent Patient Triage (`/triage`)** — 5 discrete clinical urgency tiers (zero `%` risk score), explicit **Unable to Assess** safety state, live cross-module sync to Agent Portal, Doctor/Pathway & Emergency Hub
- [x] **9. Feature 2 — Regional Voice AI Agent (`/voice`)** — 7 Bangladesh dialects, static STT preview + native browser TTS (Slow Mode), animated *Setu Apa* SVG avatar, interactive human body pain map, non-literate pictorial care cards, Doctor Bangla/English translation & red-flag escalation
- [x] **10. Feature 3 — Preliminary Healthcare Guidance Engine (`/guidance`)** — 12 illustrative routing categories (with explicit non-diagnostic protocol disclaimer) & 6-factor explainable institution recommendation cards synced live with `AppContext`
- [x] **11. Feature 4 — Centralized Patient Database & Unique Shastho ID (`/patient-db`)** — Randomly generated NID-independent Shastho ID (`SHS-XXXX-XXXX`), dual self/agent registration, no repeated registration across providers, strict authorization & patient consent gate (*ID alone never grants medical record access*), live Access Audit Log, duplicate diagnostic test prevention with BDT savings, and referral tracking & continuity of treatment

### QA & Deployment
- [x] Verify responsive layout (desktop + mobile), 15 interactive views (including Role-Based Login & isolated portals), and zero TypeScript errors (`tsc -b`)
- [x] Deploy to **Vercel** (`https://shasthosetumed.vercel.app`)
- [ ] Test deployed public URL in an **incognito window** (must load with zero login wall)

---

## 4. Lean Canvas / Pitch Deck — PPTX → PDF (Due Dec 5, 2026)

> **Hard Rule (Section 3.2):** Maximum **7 pages/slides**, uploaded to Google Drive as a **PDF** with sharing set to **"Anyone with the link can view"**.

### Research & Evidence Prep (55% of Round 1 Score!)
- [ ] Collect cited Bangladesh healthcare statistics (out-of-pocket expenditure %, Dhaka vs. rural specialist ratio, smartphone/digital literacy gap)
- [ ] Build competitive comparison matrix (ShasthoSetu vs. Arogga, DocTime, Shastho Batayon 16263, etc.) showing agent + unified coordination advantage
- [ ] Collect quick grassroots validation evidence (brief survey/interviews with patients, families, or local pharmacies on medicine/ICU/cost pain points)
- [ ] Draft realistic BDT unit economics (agent booking micro-fee split, clinic/pharmacy SaaS tiers, NGO/CSR/public-health partnerships, zero referral commissions)

### 7-Slide Build (Mapped to 100% Rubric)
- [x] **Slide 1:** Title, Tagline, Team (`BRACU XYZ`), Category 2.2, SDG 3.8 badge & Live Prototype URL/QR (`shasthosetumed.vercel.app`, 15 Interactive Views)
- [x] **Slide 2 (30%):** Problem Statement & Bangladesh Evidence (aligned with all 10 `README.md` problems)
- [x] **Slide 3 (30%):** Solution — ShasthoSetu Ecosystem, bKash-Inspired Agent Network & 5 Core Pillars (aligned with all 10 `README.md` solutions)
- [x] **Slide 4 (25%):** Market Research, Target Audience, Validation & Competitive Edge
- [x] **Slide 5 (15%):** Technical Architecture (Coordination Engine beyond LLM wrapper), Live Mockup Screenshots & 10-Day Build Plan
- [x] **Slide 6 (20%):** Lean Canvas, Sustainable Business Model, BDT Unit Economics & Scaling Plan
- [x] **Slide 7 (10%):** UN SDG 3.8 (3.8.1 & 3.8.2) + SDG 3.d Measurable KPIs & Roadmap

### Export & Sharing Verification
- [ ] Export PPTX → PDF and confirm **total page count <= 7**
- [ ] Upload PDF to Google Drive → Set **"Anyone with the link → Viewer"**
- [ ] Open Google Drive link in an **incognito window** to verify public access

---

## 5. 3-Minute Video Pitch — YouTube (Due Dec 5, 2026)

> **Hard Rule (Section 3.2 & 3.3):** Maximum **3:00**, Public or Unlisted YouTube link, strictly matching the 4-part Section 3.3 timeline.

- [ ] Script & rehearse to **2:50 – 2:58** total duration (safety margin under 3:00):
  - [ ] `0:00 – 0:30` **Introduction:** Team name, ShasthoSetu, main Bangladesh problem
  - [ ] `0:30 – 2:25` **How It Works & Tech:** Live screen recording of deployed prototype (Agent + Affordable Pathway + Emergency ICU/Ambulance + Surveillance) + planned Architecture / Coordination Engine (emphasize *not* an LLM wrapper)
  - [ ] `2:25 – 2:45` **UN Goal (SDG):** Specific SDG Target **3.8** (3.8.1 & 3.8.2) + **3.d** with measurable indicators
  - [ ] `2:45 – 3:00` **Future Plan:** Market launch, pilot expansion & sustainable scaling
- [ ] Record clean 1080p demo footage and clear narration audio
- [ ] Add visible watermark/label to any fully AI-generated image/video asset & disclose in `README.md` (Rule 7.2)
- [ ] Upload to YouTube as **Public** or **Unlisted** *(never Private)*
- [ ] Verify playback & duration (`<= 3:00`) in an **incognito window**

---

## 6. Final Disqualification Audit & Submission (Dec 5, 2026)

- [x] Audit entire repository: **zero** `/backend`, `/server`, `/api`, database schemas, API keys, or AI/ML code present
- [ ] Confirm all final Round 1 commits are pushed to `origin/main`
- [ ] Verify all **4 public links** open cleanly in an incognito browser:
  1. Google Drive Pitch Deck PDF (`<= 7 pages`)
  2. YouTube Video Pitch (`<= 3:00`)
  3. Public GitHub Repository (`MIT` licensed, Rule 7.2 disclosures complete)
  4. Deployed Static Frontend Prototype URL
- [ ] Team Leader submits the official **Round 1 Preliminary Submission Form** ahead of the Dec 5 deadline and saves confirmation proof
- [ ] **Post-Submission Hold:** Do **NOT** commit backend, DB, API, or AI code until **December 11, 2026 at 12:00 PM** *(and watch for the Dec 9 12:00 PM Top 50 announcement to lock in a Top 40 slot early!)*
