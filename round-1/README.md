# ShasthoSetu — Healthcare Within Everyone's Reach (Round 1)

> **Aethermind 2026 National Innovation Challenge — Round 1 Preliminary Submission**  
> **Category:** 2.2 Medical and Healthcare  
> **Primary UN SDG:** SDG 3.8 — Universal Health Coverage (Targets 3.8.1 & 3.8.2)  
> **Secondary UN SDG:** SDG 3.d — Early Warning & Health Risk Management  
> **Tagline:** *Bridging People, Technology and Healthcare — No smartphone required. No community left behind.*

---

> **Round 1 Rulebook Compliance Notice (Section 3.2 & Section 5.3)**  
> Per the Aethermind 2026 Official Rulebook, **prior to December 11, 2026 at 12:00 PM**, this repository contains **strictly documentation and a static, frontend-only UI prototype** powered by clearly labeled simulated data. **No backend logic, database schemas, external API integrations, or AI/ML implementations** are included in Round 1. Full system engineering begins strictly during the Round 3 10-day build window (December 11–20, 2026).

---

## 1. Round 1 Submission Links

All four required public links for the **December 5, 2026** Round 1 submission:

| # | Deliverable | Requirement | Public Link |
| :- | :--- | :--- | :--- |
| 1 | **Lean Canvas / Pitch Deck** | Google Drive PDF (max 7 slides, *Anyone with the link can view*) | [Pitch deck (Google Slides)](https://docs.google.com/presentation/d/1yUgahltYWNVo45f2elL9hflsOgkjaSfa/edit?usp=sharing&ouid=105748994554675554197&rtpof=true&sd=true) |
| 2 | **3-Minute Video Pitch** | Public or Unlisted YouTube video (max 3:00, Section 3.3 timing) | [Pitch video (unlisted YouTube)](https://youtu.be/o8nrTBd-FV4) |
| 3 | **Code Repository** | Public GitHub repo (created >= Nov 25, 2026; static mockup + docs only) | `https://github.com/zihadzafarzisan/central-hub-medical-support` |
| 4 | **Static Frontend Prototype** | Public deployed link (Vercel / Netlify / GitHub Pages) | [shasthosetumed.vercel.app](https://shasthosetumed.vercel.app) |

---

## 2. The Problem We Are Solving in Bangladesh

Access to essential healthcare in Bangladesh suffers from a compound breakdown of **fragmentation, cost opacity, and digital exclusion**:

- **Digital & Geographic Exclusion:** Most specialist doctors are concentrated in Dhaka, while millions in rural and low-income communities lack smartphones, reliable internet, or the digital literacy required to use existing telehealth apps.
- **Fragmented Emergency & Resource Discovery:** During emergencies, families lose critical hours manually calling hospitals to find vacant ICU/CCU/NICU or oxygen beds, hunting for oxygen/ICU-equipped ambulances, and visiting multiple pharmacies for essential medicines.
- **High Out-of-Pocket Burden & Cost Opacity:** Patients cannot easily compare doctor fees, diagnostic test prices, or medicine prices—nor discover free/subsidized government, NGO, or hospital welfare programs they qualify for.
- **Disconnected Records & Blind Spots:** Fragmented paper prescriptions cause duplicate diagnostic tests, while the absence of community-level symptom aggregation delays public health responses to localized outbreaks (e.g., dengue surges).

---

## 3. Our Solution: ShasthoSetu

**ShasthoSetu** is an **agent-based, centralized intelligent healthcare ecosystem** that unites patients, community healthcare agents, doctors, hospitals, pharmacies, diagnostic centers, ambulances, NGOs, and public health authorities into one coordinated platform.

### Core Pillars

1. **bKash-Inspired Community Healthcare Agent Network**  
   Trained, verified local agents act as physical healthcare access points so citizens without smartphones or digital literacy can register, find affordable care, book appointments, locate medicines, trigger emergency coordination, and receive printed/SMS confirmations. *Agents act strictly as facilitators—never diagnosing or prescribing.*

2. **Intelligent Healthcare Coordination Engine (Primary Technical Innovation)**  
   Instead of isolated directories, ShasthoSetu uses constraint-based filtering and multi-objective optimization (keeping clinical suitability and urgency as hard constraints, while optimizing cost, distance, and wait time among medically appropriate options):
   - **Emergency Coordination Mode:** Simultaneously connects emergency medical guidance, locates suitable ambulances (Basic, Oxygen, ALS, ICU + prominent `999` access), surfaces hospital bed/ICU availability (distinguishing vacant vs. free/subsidized beds), and coordinates receiving-hospital notification.
   - **Affordable Care Pathway Mode:** Matches a patient's budget and prescription across doctors, diagnostic centers (price & report-time comparison), nearby pharmacies (live stock, prices, pharmacist/doctor-approved generic options), and free/subsidized NGO or government welfare programs.

3. **Centralized Patient Database & Unique Shastho ID (Digital Health Passport)**  
   Every patient (registered via **Self-Registration** or a **Community Healthcare Agent**) receives a unique, randomly generated **NID-independent Shastho ID** (`SHS-XXXX-XXXX`) and optional printed QR card. Returning patients never re-register across participating providers, while a strict **Consent & Authorization Gate** ensures that knowing a Shastho ID alone never grants access to medical records (patients approve/revoke consent with an audit log; doctors require active consent to review clinical history; agents see only scoped navigation info). Centralized diagnostic history prevents duplicate lab tests and supports referral tracking and continuity of treatment.

4. **Community Disease Surveillance (SDG 3.d)**  
   Anonymized, aggregated encounter reports detect abnormal regional symptom clusters (e.g., dengue spikes) and alert authorized public health teams early.

---

## 4. What Is Demonstrated in the Round 1 Static Frontend

The Round 1 deployed frontend is a **static, interactive UI prototype** using clearly labeled simulated Bangladesh healthcare data to demonstrate all core user flows:

- **Role-Based Portals & Language Switcher:** Toggle between **English / বাংলা** and explore **15 focused views** across an open **Patient Demo** (zero login wall: **Home**, **Health Risk Bar Triage**, **Nearest Medicine Shop & 9-Point Safety Screening**, **Centralized Patient Database & Shastho ID**, **Healthcare Guidance Engine**, **Affordable Care Pathway**, **Regional Voice AI**, **Emergency Mode & `999`**, **Provider Sync**, and **Public Health Surveillance**) plus simulated role-based sign-in (`LoginPage`) to 4 isolated staff workspaces (**Community Healthcare Agent**, **Doctor Desk**, **Hospital Desk**, and **Pharmacy Desk**).
- **Community Agent Flow:** Assisted registration for non-smartphone patients, Digital Health Passport QR card preview (randomly generated NID-independent Shastho ID), affordable care pathway planner, and printed/SMS referral confirmation mockup.
- **Centralized Patient Database & Unique Shastho ID (`/patient-db`):** Self-registration and agent-assisted registration issuing random NID-independent Shastho IDs (`SHS-XXXX-XXXX`), returning-patient lookup without repeat registration, strict consent & authorization gate (ID alone never unlocks clinical records), patient consent controls + live Access Audit Log, duplicate diagnostic test prevention with BDT savings alerts, referral tracking & continuity of treatment, and one-click handoff into Medication Safety Screening.
- **Health Risk Bar Triage, Regional Voice AI & Preliminary Healthcare Guidance Engine:** 5-tier discrete urgency triage (zero `%` risk score), 7-dialect animated Voice AI (*Setu Apa*) with body map and pictorial cards, and 6-factor explainable institution routing across 12 illustrative concern categories.
- **Emergency ICU & Ambulance Coordination Hub:** Prominent `999` quick-access, hospital bed/ICU/CCU/NICU/ventilator tracker (vacant vs. free/subsidized), categorized ambulance finder with estimated ETA/fare, and emergency doctor consult interface.
- **Nearest Medicine Shop, 9-Point Medication Safety Screening & Diagnostics (`/medicines` — Feature 5):**
  - **Component A (Nearest Medicine Shop):** Manual search & prescription upload/OCR preview; nearby pharmacies sorted/filtered by stock, price, distance, 24/7 availability, and DGDA verification; expired batches and unverified sellers are visually flagged and blocked from unsafe reservation.
  - **Component B (9-Point Medicine Eligibility & Safety Screening):** Evaluates prescription requirement, known allergies, age restrictions, drug interactions, existing medical conditions, pregnancy considerations, generic alternatives (informational affordability only), expiry date, and pharmacy verification synced with the selected Shastho ID patient profile or a custom profile — strictly relying on a verified medication reference database + licensed pharmacist/physician review (*never independently authorizing medication use, recommending dosage changes, or substituting prescribed medicines*).
  - **Diagnostics Tab:** Lab test price, turnaround time, and accreditation comparison.
- **Provider Update & Disease Surveillance Previews:** Interactive local-state provider panel (simulating live bed/stock/price updates with pharmacy verification badges and batch expiry status) and an anonymized regional disease heatmap dashboard.

> **Simulation Notice:** All hospital bed counts, medicine inventories, ambulance statuses, doctor slots, and surveillance alerts in Round 1 are **static mock data** created solely for UI/UX demonstration.

---

## 5. Planned Architecture & 10-Day Build Stack (Round 3: Dec 11–20)

Designed to be realistically built and verified within the 10-day Round 3 sprint, going far beyond a basic AI prompt wrapper:

| Layer | Planned Technology (Built Dec 11–20 Only) | Role in ShasthoSetu |
| :--- | :--- | :--- |
| **Frontend** | Next.js, React, Tailwind CSS, Leaflet + OpenStreetMap, Recharts | Multilingual (Bangla/English) accessible web app, maps, and surveillance visualizations |
| **Backend & Realtime** | Python FastAPI + WebSockets / Supabase Realtime | Role-based APIs, live bed/pharmacy/ambulance status propagation, audit logs |
| **Database & Auth** | PostgreSQL (Supabase) with Row-Level Security (RBAC) | Consent-scoped health records, provider inventories, verified role access |
| **Coordination & AI Engine** | Google OR-Tools, NetworkX, Python ML (anomaly detection), PaddleOCR / Tesseract | Multi-objective care pathway optimization, graph routing, outbreak cluster detection, prescription OCR |
| **Communications** | SMS gateway & WebRTC/video integration (or sandboxed demo hooks) | SMS appointment confirmations for non-smartphone patients & emergency tele-consults |

---

## 6. UN SDG Alignment & Measurable Impact Indicators

- **Primary — SDG 3.8 (Universal Health Coverage):**
  - **Target 3.8.1 (Coverage of Essential Health Services):** Measured by number of non-smartphone/rural patients registered via community agents, completed doctor referrals, medicine search fulfillment rate, and emergency ambulance/ICU coordination time reduced.
  - **Target 3.8.2 (Financial Risk Protection):** Measured by average out-of-pocket savings per care pathway (via diagnostic/medicine price comparison), number of patients matched to free/subsidized/NGO care, and reduction in repeat travel or duplicate tests.
- **Secondary — SDG 3.d (Early Warning & Health Risk Management):**
  - Measured by lead time from localized symptom-cluster anomaly detection to public health alert generation.

---

## 7. Sustainable Business Model (Social Enterprise)

ShasthoSetu balances social impact with financial sustainability while keeping **emergency access and basic healthcare discovery free or subsidized**:

- **Assisted Micro-Service Fees:** Low, transparent booking/telemedicine facilitation fees shared sustainably with local community agents.
- **Institutional SaaS Subscriptions:** Affordable inventory, scheduling, bed-management, and dispatch dashboards for clinics, pharmacies, diagnostic centers, and ambulance operators.
- **Public Health, NGO & CSR Partnerships:** Grants and institutional contracts for rural agent onboarding, subsidized care directories, and anonymized disease surveillance analytics.
- **Strict Ethical Policy:** Zero referral commissions or kickbacks that could incentivize unnecessary or overpriced medical procedures.

---

## 8. Privacy, Security & Medical Ethics

- **Non-Diagnostic Guardrail:** Neither healthcare agents nor AI components diagnose diseases or prescribe medicines; clinical decisions remain strictly with verified medical professionals.
- **Consent & Access Control:** Informed patient consent, role-based access control (RBAC), encrypted data handling, audit logs, and privacy-preserving QR cards.
- **Anonymized Surveillance:** Public health dashboards operate solely on aggregated, de-identified encounter statistics.

---

## 9. AI Models, External APIs & Open-Source Tool Disclosures (Rule 7.2)

Per Section 7.2 of the Aethermind 2026 Official Rulebook, all AI models, generative tools, open-source libraries, and external resources used across Round 1 are disclosed below (see root [README.md](../README.md#ai-models-external-apis--open-source-disclosures-rule-72) for the full breakdown including planned Round 3 models):

| Category | Exact Model / Tool / Resource | Usage in Round 1 |
| :--- | :--- | :--- |
| **Agentic Coding & Reasoning AI** | **Google Antigravity** (Google DeepMind **Gemini** frontier models, including **Gemini 4 Neon**) | Concept structuring, Round 1 planning, 15-view static frontend prototyping, clinical UI redesign, copy cleanup, rulebook verification, and film production scripts |
| **AI Image Generation** | **Antigravity `image-generator` (Gemini / Imagen)** | 2 locked character sheets and 5 hand-painted rural Bangladesh scene backgrounds for the 3-minute Bangla short film *(remaining scenes rendered deterministically via HTML5/SVG/Canvas)* |
| **AI Neural Text-to-Speech (TTS)** | **Microsoft Edge Neural TTS (`edge-tts`):** `bn-BD-PradeepNeural`, `bn-BD-NabanitaNeural` *(plus `bn-IN-BashkarNeural` in v1 draft only)* | Bangladeshi Bengali character voices and narration for the 3-minute short film, sculpted with FFmpeg Rubber Band formant-preserving DSP |
| **Client-Side Browser TTS** | **Web Speech API (`window.speechSynthesis`)** | Local browser-native speech playback & Slow Mode demo in `VoiceAgentPage.tsx` (zero external ASR/TTS/LLM API calls) |
| **Frontend Libraries & Fonts** | Vite 6, React 18, TypeScript 5.7, Tailwind CSS 3.4, Lucide React, Recharts, Google Fonts (`Source Serif 4`, `Source Sans 3`, `Noto Sans Bengali`) | Static Round 1 UI prototype (15 views, simulated local data) |
| **Film Rendering & Audio Stack** *(local, gitignored)* | Python 3, Pillow, NumPy, SciPy (procedural score/ambience), FFmpeg (`libx264`, `aac`, `librubberband`), Headless Chrome/Edge (CDP), HarfBuzz | Deterministic 1080p 30-FPS rendering, sprite rigging, 30-FPS audio-driven lip-sync, and Bengali subtitles |
| **AI-Generated Media Labeling (Rule 7.2)** | Visible disclosure / watermark policy | Any fully AI-generated image/video asset included in submitted pitch media must carry a clear visible label/watermark per Section 7.2 |

---

## 10. Team & License

- **Team Name:** `BRACU XYZ` *(BRAC University)*
- **Members (2–4 Undergraduates, >= 1 STEM):**
  1. `[Name]` — `[University]` — `[Department]` *(Team Leader)*
  2. `[Name]` — `[University]` — `[Department]`
  3. `[Name]` — `[University]` — `[Department]` *(optional)*
  4. `[Name]` — `[University]` — `[Department]` *(optional)*
- **License:** Open-source under the [MIT License](../LICENSE) (per Section 7.1). All IP remains 100% owned by the team.

---

## References

- Core Concept & Vision: [research/shasthosetu-concept.md](../research/shasthosetu-concept.md)
- Round 1 Execution Plan: [round-1/buildplan.md](./buildplan.md)
