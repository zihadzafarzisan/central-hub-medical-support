# ShasthoSetu — Round 1 Build Plan

**Target Competition:** Aethermind 2026 National Innovation Challenge (BUCC)  
**Round 1 Scope:** Static Frontend Prototype + 7-Slide Pitch Deck (PPTX → PDF) + 3-Minute Video Pitch + Compliant Public Repo  
**Key Deadlines:**
- **December 4, 2026:** Team Registration Deadline (Free)
- **December 5, 2026:** Round 1 Preliminary Submission Deadline (All 4 Public Links)
- **December 9, 2026:** Top 50 Announcement (Team roster locks)

---

## 1. Non-Negotiable Rulebook Boundaries (Read Before Building)

Violating any rule below risks **immediate disqualification** (Sections 3.2, 5.3, 7.1, 7.2):

| Allowed in Round 1 (Now – Dec 5) | Strictly BANNED Before Dec 11, 12:00 PM |
| :--- | :--- |
| Static frontend UI mockup / interactive wireframe | Any backend server code (`FastAPI`, `Express`, Next.js API routes, server actions) |
| Hardcoded / local static mock JSON data (clearly labeled as simulated) | Database schemas, SQL migrations, Prisma/Supabase client setup |
| Client-side interactive state (filters, tabs, modals, form previews) | Real external API integrations (SMS, Maps API keys, WebSockets, Auth providers) |
| Documentation (`README.md`, `buildplan.md`, architecture diagrams) | Any AI/ML model code, OCR pipelines, OR-Tools optimization scripts, or LLM calls |
| Public open-source `LICENSE` (MIT / Apache 2.0) | Bulk-uploading pre-written backend/AI code or reusing an older repo (< Nov 25, 2026) |

### Where Round 1 Marks Come From (100% Rubric)
Plan team effort proportionally to the judging weights:
1. **Problem Statement & Solution Fit — 30%** *(Deck + Video + Prototype clarity)*
2. **Market Research & Target Audience — 25%** *(Deck + Video evidence)*
3. **Business Model & Scalability — 20%** *(Deck Lean Canvas + unit economics)*
4. **Technical Feasibility & Frontend Mockup — 15%** *(Deployed Static UI + realistic 10-day architecture)*
5. **UN SDG Alignment — 10%** *(Specific SDG 3.8 + 3.d targets with measurable KPIs)*

> **Strategic Takeaway:** 75% of Round 1 scoring depends on **Problem/Solution, Market Validation, and Business Model**, while 15% tests **whether the static frontend clearly shows the core user flow AND looks realistic to build in 10 days**. Keep the Round 1 frontend crisp, polished, fast, and focused on hero flows—do not over-engineer fake complexity.

---

## 2. Deliverable 1: Static Frontend Prototype

### 2.1 Technical Setup (Static-Only Guardrail)
- **Framework:** Next.js (configured with `output: 'export'` for pure static build) **OR** Vite + React + Tailwind CSS (even cleaner zero-backend guarantee for Round 1).
- **Icons & Charts:** `lucide-react` for crisp healthcare/UI icons; lightweight static SVG / CSS charts (or `recharts`) for the disease surveillance preview.
- **Data Layer:** Single static file `src/data/mockData.ts` with realistic Bangladesh sample data (Dhaka, Savar, Cumilla, Sylhet, Rangpur districts; BDT pricing; realistic hospital/pharmacy/ambulance/NGO entries) plus a persistent **"Round 1 Static UI Prototype — Simulated Data"** badge.
- **Deployment Target:** Vercel, Netlify, or GitHub Pages (public URL, zero login wall to inspect).
- **No Backend Folders:** Ensure there is no `/api`, `/backend`, `/server`, `/supabase`, or `/ml` folder anywhere in the repo prior to Dec 11 at 12:00 PM.

### 2.2 Visual & UX Direction
- **Palette:** High-trust clinical teal/emerald primary (`#0F766E` / `#0D9488`), warm slate neutrals, urgent crimson (`#DC2626`) strictly reserved for Emergency Mode & `999`, and amber for subsidy/outbreak alerts.
- **Accessibility & Inclusion:**
  - Working **English / বাংলা (Bangla)** language toggle on key navigation, headings, and patient-facing cards.
  - High contrast, large tap targets, clean print/SMS slip preview to prove non-smartphone usability.
  - Persistent top-bar **Emergency Mode** & **`999` National Hotline** trigger.

### 2.3 Screen-by-Screen Blueprint (11 Focused Views)

Every view directly demonstrates a core pillar from [shasthosetu-concept.md](../research/shasthosetu-concept.md) and ongoing Round 1 feature expansions:

| # | View / Route | Core Concept Demonstrated | Key Interactive Static Elements |
| :- | :--- | :--- | :--- |
| 1 | **Landing & Role Hub** (`/`) | Unified ecosystem + "No smartphone required" thesis | Hero value proposition, role launcher cards (*Community Agent*, *Shastho ID & Patient Database*, *Health Risk Bar Triage*, *Regional Voice AI*, *Healthcare Guidance Engine*, *Affordable Care Pathway*, *Emergency Mode*, *Medicine & Diagnostic Finder*, *Provider Update*, *Public Health*), Bangla/English toggle, quick impact counters |
| 2 | **Community Healthcare Agent Portal** (`/agent`) | bKash-inspired assisted access + Digital Health Passport | Assisted patient intake form (with informed consent checkbox + facilitator-only disclaimer), instant **Digital Health Passport QR Card** preview (privacy notice: QR holds randomly generated NID-independent Shastho ID only), **Print / SMS Referral Slip** modal, and direct launchers to Centralized Patient Database, Triage, Regional Voice AI, and Guidance Engine |
| 3 | **Shastho ID & Centralized Patient Database** (`/patient-db`) | Feature 4 — Unique NID-independent Shastho ID + Consent-Gated Continuity of Care | Unique randomly generated **NID-independent Shastho ID** (`SHS-XXXX-XXXX`), dual registration (**Self-Registration** + **Healthcare Agent Registration**) synced into shared client state, **no repeated registration** across participating providers, strict **Authorization & Consent Gate** (*knowing the Shastho ID alone never grants medical record access*), patient-controlled consent grant/revocation + live **Access Audit Log**, authorized doctor clinical record review & follow-up entry, scoped healthcare agent returning-patient assistance (zero clinical note leakage), **Duplicate Diagnostic Test Prevention** (flags valid recent tests with prior lab/date/BDT savings), and **Referral Tracking & Continuity of Treatment** timeline |
| 4 | **Health Risk Bar: Intelligent Patient Triage** (`/triage`) | Feature 1 — Structured clinical urgency classification (NO `%` risk score) | Agent-Assisted / Direct Patient intake (age, red-flag & general symptoms, duration, comorbidities, history, optional vitals + `Vitals not available`), 5 discrete urgency tiers (*Emergency / Urgent / Soon / Routine / Unable to Assess*), safe uncertainty handling, and live cross-module handoff to Doctor/Pathway, Hospital Bed Tracker & Ambulance Finder |
| 5 | **Regional Voice AI Agent** (`/voice`) | Feature 2 — Dialect-inclusive voice & visual accessibility | 7 Bangladesh regional dialects (*Standard Bangla, Sylheti, Chittagonian, Rangpuri, Noakhailla/Cumilla, Barishali, English*), static Tap-to-Speak STT preview, native browser TTS + Slow Mode, animated SVG companion (*Setu Apa*), interactive clickable human body pain map, non-literate pictorial care cards, side-by-side Doctor Standard Bangla/English translation, and direct escalation into Triage / Agent / `999` |
| 6 | **Preliminary Healthcare Guidance Engine** (`/guidance`) | Feature 3 — Right-institution routing to prevent wasted visits | 12 illustrative patient-concern routing categories (cardiac, stroke, orthopedic, dermatology, maternal, diabetes, eye, dental, mental health, trauma, primary care, pediatrics), explicit non-diagnostic disclaimer, and **6-factor explainable institution recommendation cards** (*Medical Specialty, Hospital Facilities, Location, Cost/Subsidy, Live Bed Availability, Clinical Urgency*) synced with `AppContext` |
| 7 | **Affordable Care Pathway Coordinator** (`/pathway`) | Intelligent Healthcare Coordination Engine (Non-Emergency) | Select symptom category/referral + location + max budget (BDT) + active Health Risk Bar sync → displays a unified **Recommended Care Pathway** comparing: (a) suitable Doctors & chamber fees, (b) Diagnostic centers & test prices, (c) Nearby pharmacies & medicine costs, and (d) Eligible Free/Subsidized Govt & NGO Aid — showing **Estimated Total Savings (BDT)** |
| 8 | **Emergency Response Hub** (`/emergency`) | Unified Emergency Doctor + ICU + Ambulance Coordination | Prominent `999` quick-dial banner, active Triage filter sync, live-style **Hospital Bed/ICU/CCU/NICU/Ventilator** cards (clearly distinguishing *Vacant Beds* vs. *Free/Subsidized Beds* + "Request Confirmation" modal), categorized **Ambulance Finder** (*Basic / Oxygen / ALS / ICU* with ETA, equipment & estimated BDT fare), and **Emergency Doctor Audio/Video Connect** UI preview |
| 9 | **Nearest Medicine Shop, Medication Safety Screening & Diagnostics** (`/medicines`) | Feature 5 — Real-Time Pharmacy Finder + 9-Point Eligibility & Safety Screening + Diagnostics | **Component A (Nearest Medicine Shop):** Manual search & Prescription Upload/OCR preview, nearby pharmacies sorted/filtered by stock, price, distance, availability & DGDA verification, expired-batch & unverified-pharmacy visual warning + unsafe reservation block.<br>**Component B (9-Point Medicine Eligibility & Safety Screening):** Evaluates prescription requirement, known allergies, age restrictions, drug interactions, existing medical conditions, pregnancy considerations, generic alternatives, expiry date, and pharmacy verification synced with Shastho ID patient profile or custom intake — strictly relying on a verified medication reference database + licensed pharmacist/physician review (never independently authorizing use, recommending dosage changes, or auto-substituting prescribed medicines).<br>**Tab 3 (Diagnostics):** Compare lab test prices, report turnaround, and accreditation badges |
| 10 | **Provider Quick-Update Demo** (`/provider`) | Multi-stakeholder ecosystem freshness (Hospital / Pharmacy / Ambulance) | Clean role tabs allowing judges to toggle simulated ICU bed counts, pharmacy stock status, or ambulance availability in local browser state—and immediately see those updates reflected on Emergency Hub, Medicine Finder, and Healthcare Guidance Engine |
| 11 | **Disease Surveillance Dashboard** (`/surveillance`) | Community Disease Surveillance (SDG 3.d) | Anonymized regional heatmap/district breakdown (simulated Bangladesh divisions/districts), symptom trend chart (e.g., Dengue fever cluster rising in a district), early-warning alert banner for public health officers, and privacy badge (*100% anonymized & aggregated*) |

### 2.4 Feature Implementation Tracker (Round 1 Static Frontend)

> **Tracking Rule:** Every feature added to ShasthoSetu Round 1 is logged and tracked here alongside strict Aethermind 2026 static-only compliance verification (zero backend, database, external API, or AI/ML code prior to Dec 11, 12:00 PM).

| Feature / Milestone | Views & Key Components | Compliance & Safety Guardrails | Status |
| :--- | :--- | :--- | :--- |
| **Core 7 Ecosystem Views** | `LandingPage`, `AgentPortalPage` (+ QR Passport & Print/SMS Slip), `PathwayPage`, `EmergencyHubPage`, `MedicineDiagnosticPage`, `ProviderUpdatePage`, `SurveillancePage` | 100% static mock data, `EN / বাংলা`, persistent Simulated Data banner, `999` emergency CTA, non-diagnostic disclaimers | **Done & Verified** |
| **Feature 1 — Health Risk Bar: Intelligent Patient Triage** | `TriagePage`, `HealthRiskBar` (full + compact context banner), synced into `AgentPortalPage`, `PathwayPage`, `EmergencyHubPage` | 5 discrete protocol urgency tiers only (strictly **zero `%` risk score**), explicit **Unable to Assess** safety state for incomplete data | **Done & Verified** |
| **Feature 2 — Regional Voice AI Agent with Animated Visual Responses** | `VoiceAgentPage`, `AnimatedAssistantAvatar` (*Setu Apa*), `InteractiveBodyMap`, `PictorialCareCards`, integrated into `LandingPage`, `AgentPortalPage`, `TriagePage` | 7 Bangladesh dialects, static STT preview + native browser `window.speechSynthesis` (Slow Mode), zero external ASR/LLM APIs, Doctor Bangla/English translation & red-flag escalation | **Done & Verified** |
| **Feature 3 — Preliminary Healthcare Guidance Engine** | `GuidancePage`, `RoutingReferenceTable`, live `AppContext.hospitals` & `triageAssessment` sync, integrated into `LandingPage`, `AgentPortalPage`, `EmergencyHubPage` | 12 illustrative routing categories with explicit *"not a complete symptom-to-diagnosis protocol"* disclaimer; 6-factor explainable institution recommendations (no bare ranking or `%` score) | **Done & Verified** |
| **Feature 4 — Centralized Patient Database with Unique Patient ID (Shastho ID)** | `PatientDatabasePage`, `ShasthoIdCard`, `DualRegistrationHub`, `AccessConsentSimulator`, `DiagnosticRepeatGuard`, `ReferralContinuityPanel`, synced across `AppContext`, `AgentPortalPage`, `LandingPage`, `Layout` | Randomly generated NID-independent Shastho ID (`SHS-XXXX-XXXX`), strict authorization & patient consent gate (*ID alone never grants medical record access*), scoped agent returning-patient view, audit log, 100% static client-side simulation (zero backend/SQL/auth API) | **Done & Verified** |
| **Feature 5 — Nearest Medicine Shop & Medication Safety Screening** | `MedicineDiagnosticPage`, `NearestPharmacyCard`, `PrescriptionUploadModal`, `MedicationSafetyScreener`, `SafetyChecksMatrix`, synced across `AppContext`, `PatientDatabasePage`, `ProviderUpdatePage`, `LandingPage` | Verified medication reference DB (`VERIFIED_MEDICATION_SAFETY_DB`) + licensed pharmacist/physician review boundary (*never independently authorizes medication use, recommends dosage changes, or auto-substitutes prescribed medicines*); flags & blocks expired batches and unverified pharmacies; 100% static client-side simulation (zero backend/OCR/AI API) | **Done & Verified** |
| **Copy pass: remove AI slop across the frontend** | All 11 views, shared components, and display strings in mockData.ts | Copy-only edits; no logic or layout changes; every clinical, consent, and simulated-data disclaimer kept | **Done & Verified** |
| **Medical Website UI Redesign** | Design system (Source Serif 4 + Source Sans 3), grouped medical navbar, clinical light surfaces across all 11 views | Static UI styling & navigation only; zero backend/API/AI code; all clinical, consent, pharmacist-review & Round 1 simulated-data disclaimers preserved | **Done & Verified** |
| **UI Simplification Pass** | Minimal 1-bar navigation, focused 6-task homepage, tabbed & progressive-disclosure flows across all 11 views | UI layout simplification only; 100% of features, consent/safety rules, EN/BN copy, and Round 1 compliance kept | **Done & Verified** |
| **Role-Based Login & Isolated Portals** | `LoginPage`, `DoctorPortalPage`, `HospitalPortalPage`, `PharmacyPortalPage`, role-aware `Layout` & `AgentPortalPage` | 100% client-side simulated demo credentials; zero login wall for Patient Demo; strict role & data separation | **Done & Verified** |

### 2.5 Frontend Quality Checklist
- [ ] Zero console errors, zero broken links, responsive on laptop (judge screening) and mobile.
- [ ] Every clinical/AI screen carries a clear non-diagnostic guardrail note (*"Facilitates coordination — does not replace licensed doctors"*).
- [ ] Every data table/card clearly indicates simulated Round 1 preview data.
- [ ] Live URL loads cleanly in an incognito browser window without sign-in.

---

## 3. Deliverable 2: Pitch Deck / Lean Canvas (PPTX → Google Drive PDF)

**Rulebook Constraint (Section 3.2):** Maximum **7 pages/slides**, exported as PDF on Google Drive with sharing set to **"Anyone with the link can view"**.

### Exact 7-Slide Structure (Mapped to 100% Rubric)

| Slide | Title | Target Rubric Weight | Must-Include Content |
| :- | :--- | :--- | :--- |
| **1** | **ShasthoSetu — Healthcare Within Everyone's Reach** | Opening Hook | Team name, Category 2.2 (Medical & Healthcare), SDG 3.8 badge, one-line thesis (*bKash-inspired community agent network + intelligent healthcare coordination engine*), live prototype QR/link |
| **2** | **The Crisis: Fragmented Care & Digital Exclusion in Bangladesh** | **Problem Statement (30%)** | Hard Bangladesh healthcare realities: Dhaka-heavy specialist concentration, high out-of-pocket medical expenditure (~70%+), rural smartphone/literacy barrier, hours lost calling hospitals for ICU beds / hunting pharmacies / finding ambulances |
| **3** | **Our Solution: ShasthoSetu Ecosystem & Core Flows** | **Solution Fit (30%)** | Visual ecosystem diagram showing the 2 access paths (**Community Agent** for non-smartphone users + **Direct Web App**) connecting Doctors, Hospitals/ICUs, Pharmacies, Diagnostics, Ambulances & Subsidized Aid; explicit clinical/ethical boundary (facilitator, not doctor) |
| **4** | **Market Research, Target Audience & Competitive Edge** | **Market Research (25%)** | Defined target segments (rural/low-income underserved patients via agents, urban emergency families, SME pharmacies/clinics/diagnostics), Bangladesh market sizing (TAM/SAM/SOM with credible citations), **comparison matrix** vs. existing apps (e.g., Arogga, DocTime, Shastho Batayon 16263) proving ShasthoSetu's unique agent + unified coordination moat, plus user validation insights (quick survey/interviews with patients, pharmacies, or students' families) |
| **5** | **Technical Innovation, Prototype & 10-Day Build Feasibility** | **Tech Feasibility & Mockup (15%)** | Architecture diagram of the **Intelligent Healthcare Coordination Engine** (Constraint-based filtering + multi-objective optimization via OR-Tools/NetworkX + PaddleOCR + Anomaly Detection — clearly *not* a prompt wrapper), clean screenshots of the live Round 1 static frontend, and a realistic **Dec 11–20 10-day sprint table** |
| **6** | **Sustainable Business Model & Scaling Across Bangladesh** | **Business Model (20%)** | Lean Canvas summary + **Unit Economics** in BDT (e.g., 20–30 BDT assisted booking micro-fee with agent revenue share, 500–2,000 BDT/mo provider SaaS tier for pharmacies/diagnostics/hospitals, NGO/CSR/public-health contracts; emergency discovery stays free; zero unethical referral commissions) + 3-phase geographic scaling plan |
| **7** | **UN SDG 3.8 (+ 3.d) Impact & Execution Roadmap** | **SDG Alignment (10%)** | Explicit mapping to **SDG 3.8.1** (essential care access), **SDG 3.8.2** (financial risk protection), and **SDG 3.d** (outbreak early warning) with **quantifiable KPIs** (e.g., search time reduction, % cost savings per pathway, non-smartphone patients served) + post-competition pilot roadmap |

### Deck Design & Verification Rules
- Build in **PowerPoint (PPTX)** (16:9 widescreen, minimal text per slide, large readable typography >= 14pt, high-contrast diagrams/tables).
- Back every market statistic with a brief source footnote (e.g., WHO / DGHS / BBS / World Bank).
- Keep the final exported PDF **strictly <= 7 pages** (verify page count after export!).
- Upload PDF to Google Drive → Set **"Anyone with the link → Viewer"** → Verify in an incognito tab.

---

## 4. Deliverable 3: 3-Minute Video Pitch (YouTube)

**Rulebook Constraint (Section 3.2 & 3.3):** Public or Unlisted YouTube link, **maximum 3:00**, strictly following the 4-segment time plan.

### Script & Storyboard Plan (Target: 2:55 total for 5-second safety buffer)

| Timestamp | Segment (Rule 3.3) | Visuals on Screen | Spoken Narrative Focus |
| :--- | :--- | :--- | :--- |
| **0:00 – 0:30** *(30s)* | **Introduction** | Slide 1 + Slide 2 visuals (clean motion/cutaway) | Introduce **Team Name** and **ShasthoSetu**. Hook with a relatable Bangladesh scenario: a rural or low-income family facing an emergency or prescription with no smartphone, scattered pharmacies, unknown ICU beds, and unaffordable fees. |
| **0:30 – 2:25** *(1m 55s)* | **How It Works & Tech** | **Live screen recording** of the deployed Round 1 static frontend (1m 20s) + **Architecture diagram** (35s) | Walk through 3 tight flows on the live deployed prototype: (1) **Community Agent** registering a patient, issuing a QR Health Passport & running the **Affordable Care Pathway** (doctor + diagnostic comparison + pharmacy stock + subsidy); (2) **Emergency Mode** showing ICU/bed availability, ambulance options & `999`; (3) **Provider Quick-Update & Disease Surveillance heatmap**. Then switch to the **Architecture Slide**: explain the Intelligent Coordination Engine (constraint filtering + OR-Tools multi-objective optimization + OCR + anomaly detection), emphasize it is *not* an LLM wrapper, and confirm simulated data now vs. 10-day build Dec 11–20. |
| **2:25 – 2:45** *(20s)* | **UN Goal (SDG)** | Slide 7 (SDG 3.8 & 3.d visual KPIs) | State **UN SDG Target 3.8** (3.8.1 essential service coverage + 3.8.2 financial protection) and **SDG 3.d** (early warning surveillance). Cite measurable impact metrics (care cost savings, emergency coordination time, underserved patients reached). |
| **2:45 – 3:00** *(15s)* | **Future Plan** | Slide 6 / Roadmap closing screen | Explain go-to-market: pilot community agents with partner pharmacies/clinics in 1–2 underserved areas, scale via sustainable micro-fees + institutional SaaS + NGO/govt partnerships nationwide. Close with tagline: *"ShasthoSetu — No smartphone required. No community left behind."* |

### Video Production Checklist
- [ ] Total runtime **<= 3:00** (aim for `2:50–2:58`).
- [ ] Clear narration audio (no background echo/noise); 1080p screen capture of the deployed frontend.
- [ ] If any AI-generated visuals or voiceovers are used, include a clear visible watermark/label AND list the tool in `README.md` (Rule 7.2).
- [ ] Upload to YouTube as **Public** or **Unlisted** (NOT Private!) and test link in an incognito browser.

---

## 5. Execution Timeline (Dec 3 → Dec 5, 2026)

### Day 1 — December 3 (Foundation, Research & Frontend Core)
- **Track A (Frontend):**
  - Scaffold static frontend app (Vite + React + Tailwind CSS or Next.js static export) inside the repo.
  - Create `src/data/mockData.ts` with realistic simulated Bangladesh datasets (doctors, hospitals/ICUs, pharmacies/medicines, diagnostics, ambulances, NGO aid, surveillance districts).
  - Build Navigation Shell (Bangla/English toggle, Emergency `999` header, Simulated Data banner) + Views 1–4 (Landing, Agent Portal + QR Card, Affordable Pathway Coordinator, Emergency Hub).
- **Track B (Research, Market & Deck):**
  - Collect verified Bangladesh healthcare statistics (out-of-pocket spending, doctor-to-patient ratio outside Dhaka, smartphone/internet penetration, pharmacy/diagnostic market size).
  - Conduct quick grassroots validation (e.g., 10–15 brief responses from students' families, local pharmacies, or community contacts on medicine/ICU search pain points) to strengthen the 25% Market Research score.
  - Draft copy and unit economics for all 7 slides.

### Day 2 — December 4 (**Team Registration Deadline!** + Complete Prototype & Deck)
- **Morning Priority:** **Complete Official Team Registration** (Free — verify 2–4 undergrad members, >= 1 STEM member, designated Team Leader).
- **Track A (Frontend):**
  - Build Views 5–7 (Medicine & Diagnostic Finder + OCR modal preview, Provider Quick-Update live-state demo, Disease Surveillance heatmap/chart).
  - Responsive polish, Bangla translation pass, and deploy to Vercel / Netlify / GitHub Pages.
- **Track B (Deck & Repo Docs):**
  - Finalize 7-slide PPTX, embed real screenshots from the deployed prototype, export to PDF (verify <= 7 pages), upload to Google Drive.
  - Add root `LICENSE` (MIT) and sync root `README.md` with Round 1 links and full Rule 7.2 AI/tool disclosures.

### Day 3 — December 5 (**Round 1 Preliminary Submission Deadline!**)
- **Morning:** Record screen walkthrough of the deployed prototype + voiceover following the exact 3.3 timestamps; edit video (<= 3:00); upload to YouTube (Public/Unlisted).
- **Midday:** Update all 4 public links in `README.md`, run the Final Compliance Audit below, push final documentation/static frontend commit to GitHub.
- **Afternoon (well ahead of deadline):** Submit the official Round 1 Preliminary Submission form via the Team Leader and double-check confirmation receipt.

---

## 6. Final Pre-Submission Compliance Audit

Run through every item before submitting on **December 5, 2026**:

- [ ] **Team registered** by December 4, 2026 (2–4 undergrads, >= 1 STEM member).
- [ ] **GitHub repo** is **Public**, created on or after **Nov 25, 2026**, and has an **Open-Source License** (`MIT` or `Apache 2.0`).
- [ ] **Strict Code Ban Verified:** Repository contains **ZERO** backend logic, database schemas, API integrations, or AI/ML code.
- [ ] **README.md Disclosures (Rule 7.2):** All AI tools, open-source libraries, and external tools are clearly listed.
- [ ] **Deployed Prototype URL** opens publicly in incognito, clearly labels simulated data, and showcases core flows smoothly.
- [ ] **Pitch Deck PDF** is **<= 7 pages**, opens in incognito on Google Drive (*Anyone with the link can view*).
- [ ] **YouTube Pitch Video** is **<= 3:00**, Public or Unlisted, matches Section 3.3 timing, and labels/watermarks any fully AI-generated visuals/audio.
- [ ] **No backend/AI coding started** until **December 11, 2026 at 12:00 PM** (once confirmed in Top 40).
