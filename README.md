# ShasthoSetu — Healthcare Within Everyone's Reach

**Bridging People, Technology and Healthcare — No smartphone required. No community left behind.**

[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](./LICENSE)
[![Category](https://img.shields.io/badge/Category-2.2%20Medical%20%26%20Healthcare-0f766e.svg)](#overview)
[![UN SDG](https://img.shields.io/badge/UN%20SDG-3.8%20Universal%20Health%20Coverage-2563eb.svg)](#un-sdg-alignment)
[![Phase](https://img.shields.io/badge/Aethermind%202026-Round%201%20(Static%20Mockup%20%26%20Docs)-d97706.svg)](#round-1-compliance-notice)

---

## Round 1 Compliance Notice

Per Sections 3.2 and 5.3 of the **Aethermind 2026 Official Rulebook**, prior to **December 11, 2026 at 12:00 PM**, this public repository contains **strictly documentation and the static Round 1 frontend UI prototype** (`15 interactive views`) using clearly labeled local simulated data. **No backend logic, database schemas, external API integrations, or AI/ML model implementations** are written or committed before the Round 3 build window opens (December 11–20, 2026).

---

## Round 1 Preliminary Submission Links (Due Dec 5, 2026)

| Deliverable | Requirement (Section 3.2) | Link |
| :--- | :--- | :--- |
| **Lean Canvas / Pitch Deck** | Google Drive PDF (max 7 slides, *Anyone with the link can view*) | [Pitch deck (Google Slides)](https://docs.google.com/presentation/d/1yUgahltYWNVo45f2elL9hflsOgkjaSfa/edit?usp=sharing&ouid=105748994554675554197&rtpof=true&sd=true) |
| **3-Minute Video Pitch** | Public / Unlisted YouTube (max 3:00, Section 3.3 time plan) | [Pitch video (unlisted YouTube)](https://youtu.be/o8nrTBd-FV4) |
| **Static Frontend Prototype** | Public deployed URL (Vercel / Netlify / GitHub Pages — zero login wall) | [shasthosetumed.vercel.app](https://shasthosetumed.vercel.app) |
| **Public GitHub Repository** | Created >= Nov 25, 2026, MIT Licensed, static mockup + docs only | [central-hub-medical-support](https://github.com/zihadzafarzisan/central-hub-medical-support) |

---

## Overview

In Bangladesh, timely healthcare is blocked by fragmented providers, opaque treatment costs (`74–79%` out-of-pocket spending), Dhaka-heavy specialist concentration (`~75%` of doctors in cities), and a digital divide (`~26%` rural smartphone ownership) that excludes millions without smartphones or digital literacy.

**ShasthoSetu** is an **agent-based, centralized intelligent healthcare ecosystem** connecting patients, trained community healthcare agents, doctors, hospitals, pharmacies, diagnostic centers, ambulance operators, NGOs, and public health authorities.

---

## Problems & Solutions Solved Throughout the Project

### Part A: Core Bangladesh Healthcare Problems Solved by ShasthoSetu

| # | Real-World Problem | ShasthoSetu Solution | Round 1 Prototype View(s) & SDG Target |
| :- | :--- | :--- | :--- |
| **1** | **Digital & Smartphone Exclusion in Rural Communities:** Millions of rural and low-income citizens cannot use app-only telehealth platforms due to lacking smartphones, internet, or digital literacy. | **bKash-Inspired Community Healthcare Agent Network:** Verified local agents act as physical access points to register patients, navigate care, issue printed/SMS referral slips, and generate NID-independent QR health cards. *Agents strictly facilitate navigation—never diagnosing or prescribing.* | `AgentPortalPage` (`/agent`), `LandingPage` (`/`) — **SDG 3.8.1** |
| **2** | **Regional Dialect & Low-Literacy Barriers:** Standard text-only English/Bangla interfaces alienate elderly, non-literate, and regional dialect speakers. | **7-Dialect Regional Voice AI Companion (*Setu Apa*):** Supports *Standard Bangla, Sylheti, Chittagonian, Rangpuri, Noakhailla/Cumilla, Barishali,* and *English* with Slow Mode browser TTS, an interactive clickable body pain map, non-literate pictorial care cards, and side-by-side Doctor Standard Bangla/English translation. | `VoiceAgentPage` (`/voice`) — **SDG 3.8.1** |
| **3** | **Unsafe Self-Triage & Misleading AI Risk Percentages:** Generic chatbots or opaque `%` risk scores can create false reassurance or panic during acute medical events. | **Health Risk Bar (5-Tier Clinical Urgency Triage):** Maps symptoms, red flags, duration, comorbidities, and optional vitals to **5 discrete protocol urgency tiers** (*Emergency / Urgent / Soon / Routine / Unable to Assess*) with strictly **zero `%` risk score**, safe uncertainty handling, and live handoff to Emergency or Care Pathways. | `TriagePage` (`/triage`), `HealthRiskBar` — **SDG 3.8.1** |
| **4** | **Wrong Hospital Visits & Wasted Travel:** Patients outside Dhaka often travel hours to facilities that lack the required specialty, equipment, or beds. | **Preliminary Healthcare Guidance Engine:** Covers 12 illustrative health concern categories (explicitly labeled non-diagnostic) and produces **6-factor explainable institution recommendations** (*Medical Specialty, Hospital Facilities, Location, Cost/Subsidy, Live Bed Availability, Clinical Urgency*). | `GuidancePage` (`/guidance`) — **SDG 3.8.1** |
| **5** | **Fragmented Emergency ICU, Bed & Ambulance Search:** Families lose critical hours manually calling hospitals for vacant ICU/CCU/NICU/oxygen beds and hunting equipped ambulances. | **Unified Emergency Response Hub:** Provides prominent `999` quick-dial access, real-time hospital bed/ICU/CCU/NICU/ventilator status (explicitly separating *Vacant* vs. *Free/Subsidized* beds), categorized ambulance discovery (*Basic / Oxygen / ALS / ICU* with ETA & fare), and emergency doctor consult preview. | `EmergencyHubPage` (`/emergency`) — **SDG 3.8.1** |
| **6** | **Catastrophic Out-of-Pocket Costs & Hidden Subsidies:** Patients face opaque doctor/diagnostic/medicine fees and rarely know which government, NGO, or hospital welfare programs they qualify for. | **Affordable Care Pathway Coordinator:** Matches medical need, location, and BDT budget across doctors, diagnostic lab price/turnaround comparisons, nearby pharmacies, and eligible free/subsidized welfare aid—displaying **Estimated Total Savings (BDT)** without removing clinically necessary care. | `PathwayPage` (`/pathway`) — **SDG 3.8.2** |
| **7** | **Fragmented Paper Records, Repeated Registration & Duplicate Tests:** Disconnected paper slips force repeated intake across providers and unnecessary repeat diagnostic tests. | **Centralized Patient Database & Unique Shastho ID (`SHS-XXXX-XXXX`):** Randomly generated, **NID-independent Digital Health Passport** with dual self/agent registration, strict **Authorization & Consent Gate** (*knowing an ID alone never unlocks clinical records*), live Access Audit Log, **Duplicate Diagnostic Test Guard** with BDT savings alerts, and referral continuity tracking. | `PatientDatabasePage` (`/patient-db`) — **SDG 3.8.1 & 3.8.2** |
| **8** | **Medicine Stockouts, Unverified Sellers & Unsafe Drug Interactions:** Patients visit multiple pharmacies for prescribed drugs while facing expired batches, counterfeit sellers, allergy/interaction risks, and costly brands. | **Nearest Medicine Shop & 9-Point Medication Safety Screening:** Combines manual search and prescription upload/OCR preview with DGDA-verified pharmacy discovery (blocking expired batches and unverified sellers) plus a 9-point safety check (*Rx status, allergies, age, interactions, conditions, pregnancy, informational generics, expiry, seller verification*) synced to the Shastho ID profile under strict licensed pharmacist/physician review boundaries. | `MedicineDiagnosticPage` (`/medicines`) — **SDG 3.8.1 & 3.8.2** |
| **9** | **Stale Provider Data & Multi-Role Privacy Leakage:** Static directories quickly go out of date, while flat portals risk exposing clinical records across unrelated roles. | **Role-Based Login, Isolated Workspaces & Provider Sync:** Dedicated portals for **Doctor, Hospital, Pharmacy,** and **Community Agent** (behind simulated demo sign-in and `RoleGuard`, keeping Patient Demo 100% open without a login wall) plus live local-state bed, stock, expiry, and ambulance synchronization across views. | `LoginPage`, `DoctorPortalPage`, `HospitalPortalPage`, `PharmacyPortalPage`, `ProviderUpdatePage` — **SDG 3.8** |
| **10** | **Delayed Outbreak Detection & Public Health Blind Spots:** Localized symptom spikes (e.g., dengue surges) go undetected until hospitals are already overwhelmed. | **Community Disease Surveillance Dashboard:** Aggregates 100% anonymized, de-identified district symptom trends—explicitly distinguishing **Suspected Symptoms** from **Confirmed Cases**—to trigger early-warning alerts for public health teams. | `SurveillancePage` (`/surveillance`) — **SDG 3.d** |

---

### Part B: Engineering, UX & Production Problems Solved During Round 1 Development

| # | Challenge Encountered | Engineering / Production Solution Implemented |
| :- | :--- | :--- |
| **1** | **Demonstrating a Full Multi-Stakeholder Ecosystem Under Round 1's Zero-Backend Rule (Sections 3.2 & 5.3):** Needed interactive bed updates, consent workflows, registration sync, and safety screening without writing any banned backend, DB, external API, or AI code before Dec 11. | Architected a unified client-side React state store (`AppContext.tsx`) backed by realistic Bangladesh `mockData.ts`, enabling live cross-view synchronization (e.g., Hospital/Pharmacy updates reflect immediately in Emergency, Guidance, and Medicine Finder) while maintaining **zero** backend, SQL, API, or ML code. |
| **2** | **Balancing Role Isolation with Zero-Login-Wall Judge Inspection:** Judges must inspect the deployed Round 1 prototype in incognito without hitting a signup wall, yet clinical/hospital/pharmacy/agent data must stay strictly separated. | Opened the **Patient Demo** (`Home`, `Triage`, `Medicines`, `Shastho ID`, `Hospital Guide`, `Care Plan`, `Voice`, `Emergency 999`, `Provider Sync`, `Surveillance`) directly on load with zero login wall, while isolating staff workspaces (`Doctor`, `Hospital`, `Pharmacy`, `Agent`) via `RoleGuard` and one-click simulated demo accounts in `LoginPage`. |
| **3** | **Eliminating Cluttered UI & Generic "AI-Slop" Copy in a High-Trust Medical Interface:** Early drafts had dense navigation and verbose placeholder-style text that reduced readability on mobile and laptop screens. | Executed a dedicated copy-cleanup pass, clinical medical UI redesign (`Source Serif 4` + `Source Sans 3` + `Noto Sans Bengali`), and single-bar progressive-disclosure navigation (`More` menu + 6 focused homepage task cards) while preserving 100% of medical, consent, pharmacist-review, and simulated-data guardrails. |
| **4** | **3-Minute Bangla Short Film Character Consistency, Sprite Artifacts & Audio Realism (`ShasthoSetu_Final_Bangla.mp4`):** Initial v1 film renders suffered from overlapping sprite crop slivers, trapped cream paper holes/halos, rigid paper-cutout staging, memory double-exposure bleed-through, Indian Bengali (`bn-IN-*`) voice mismatch, and sped-up dialogue. | Built a deterministic connected-component sprite extraction, hole-clearing, and color-decontamination pipeline (`build_character_rigs.py`); added pixel-locked facial rig anchors with 30-FPS audio-driven lip-sync envelopes and grounded painterly backdrops (`scene_engine_v2.html`, `ending_v4_engine.html`); and upgraded audio to strictly Bangladeshi Bengali neural voices (`bn-BD-PradeepNeural`, `bn-BD-NabanitaNeural`) with clause-level emotional directing and FFmpeg Rubber Band formant-preserving pitch shifting (`generate_audio_v3_emotional.py`, `build_ending_v4.py`). |

---

## UN SDG Alignment

- **Primary — UN SDG Target 3.8 (Universal Health Coverage):**
  - **3.8.1 (Essential Health Services Coverage):** Assisted community-agent onboarding, 7-dialect voice accessibility, 5-tier urgency triage, right-facility guidance, essential medicine availability, and faster emergency ICU/ambulance coordination.
  - **3.8.2 (Financial Risk Protection):** Transparent consultation/diagnostic/medicine price comparisons, duplicate diagnostic test prevention, affordable care pathway optimization, and free/subsidized care matching.
- **Secondary — UN SDG Target 3.d (Early Warning & Health Risk Management):** Anonymized community-level disease surveillance distinguishing suspected symptom clusters from confirmed cases for early public health alerts.

---

## Sustainable Business Model

ShasthoSetu operates as a **social enterprise** keeping emergency discovery and essential healthcare information free or subsidized:
- Low, transparent assisted booking and telemedicine facilitation fees (shared sustainably with local community agents).
- Institutional SaaS subscriptions for pharmacies, clinics, diagnostic centers, hospitals, and ambulance operators.
- Government, NGO, and CSR partnerships for rural agent onboarding and anonymized public health surveillance.
- **Zero referral commissions** that could incentivize unnecessary or expensive medical treatment.

---

## Repository Structure

```text
.
├── LICENSE                          # MIT Open-Source License (Rule 7.1)
├── README.md                        # Repository overview, problems & solutions, links & Rule 7.2 AI disclosures
├── research/
│   └── shasthosetu-concept.md       # Complete 18-section ShasthoSetu concept & architecture document
└── round-1/
    ├── README.md                          # Detailed Round 1 submission overview & architecture plan
    ├── buildplan.md                       # Round 1 execution plan & Feature Implementation Tracker
    ├── checklist.md                       # Round 1 master compliance & submission checklist
    ├── ShasthoSetu_Round1_Pitch_Deck.pptx # 7-slide Round 1 Lean Canvas & Pitch Deck (Team BRACU XYZ)
    └── frontend/                          # Static Vite + React + TypeScript + Tailwind UI prototype (15 views)
```

---

## AI Models, External APIs & Open-Source Disclosures (Rule 7.2)

Per **Section 7.2 of the Aethermind 2026 Official Rulebook**, every AI model, generative media engine, voice model, open-source library, and external resource used across the entire project—as well as the planned Round 3 AI architecture—is transparently disclosed below.

### 1. AI Models Used Throughout This Project (Round 1 Development, Research & Film Production)

| Category | Exact AI Model / Service | Provider | How It Was Used in This Project |
| :--- | :--- | :--- | :--- |
| **Agentic Coding & Reasoning Models** | **Google Antigravity** (powered by Google DeepMind **Gemini** frontier models, including **Gemini 4 Neon**) | Google DeepMind | Concept structuring, Round 1 compliance planning, static React/TypeScript/Tailwind frontend prototyping (15 views), clinical UI redesign & copy cleanup, rulebook verification audit, and Python/HTML5 film rendering scripts. |
| **AI Image Generation Model** | **Antigravity `image-generator` (Gemini / Imagen Image Generation)** | Google DeepMind | Generated the 2 locked master character sheets (`char_sheet_family.jpg`, `char_sheet_community.jpg`) and 5 hand-painted 2D rural Bangladesh scene backgrounds (`scene_01a.jpg`, `scene_01b.jpg`, `scene_02a.jpg`, `scene_04a.jpg`, `scene_04b.jpg`) used in the 3-minute Bangla animated short film. *(All remaining 7 composite scenes and ending frames were deterministically rendered in HTML5/SVG/Canvas—not generative video AI.)* |
| **Neural Text-to-Speech (TTS) — Primary Bangladeshi Male** | **`bn-BD-PradeepNeural`** *(via Microsoft Edge Neural TTS / `edge-tts`)* | Microsoft Azure Neural TTS | Synthesized Bangladeshi Bengali dialogue & narration for Narrator, Teenage Boy, Father, Villager, Relative, and Community Agent in the 3-minute Bangla short film (`v1`–`v4`), sculpted via FFmpeg Rubber Band formant-preserving pitch shifting and warm EQ. |
| **Neural Text-to-Speech (TTS) — Primary Bangladeshi Female** | **`bn-BD-NabanitaNeural`** *(via Microsoft Edge Neural TTS / `edge-tts`)* | Microsoft Azure Neural TTS | Synthesized Bangladeshi Bengali dialogue for Mother and the *Setu Apa* Voice AI demonstrations in the 3-minute Bangla short film. |
| **Neural Text-to-Speech (TTS) — Baseline Prototype Male** | **`bn-IN-BashkarNeural`** *(via Microsoft Edge Neural TTS / `edge-tts`)* | Microsoft Azure Neural TTS | Used only in the initial `v1` baseline film audio draft for Father and Agent roles; replaced in `v2`/`v3`/`v4` production audio by strictly Bangladeshi `bn-BD-*` voices for dialect authenticity. |
| **Client-Side Browser Speech Synthesis** | **Web Speech API (`window.speechSynthesis`)** | Local Web Browser (W3C Standard) | Used strictly client-side in `VoiceAgentPage.tsx` (Feature 2 Regional Voice AI prototype) for offline/browser-native spoken playback and Slow Mode demo. **Zero external ASR/TTS/LLM APIs are called in Round 1.** |

> **Section 7.2 AI Media Labeling & Watermark Policy:** Per Rule 7.2, any fully AI-generated image or video segment included in our submitted pitch video or deck must carry a clear, visible disclosure label/watermark (e.g., *"AI-Generated Visuals & Neural Voice"*). The short film's musical score and rural Bangladesh ambience were synthesized procedurally using Python NumPy/SciPy DSP (**zero AI music generators** were used).

### 2. Open-Source Libraries, Rendering Tools & External Resources Used in Round 1

| Layer | Tools / Libraries | Usage |
| :--- | :--- | :--- |
| **Static Frontend Prototype** | React 18, TypeScript 5.7, Vite 6, Tailwind CSS 3.4, Lucide React, Recharts | Pure static 15-view interactive UI prototype powered by local simulated data (`round-1/frontend/`). |
| **Web Typography** | Google Fonts (`Source Serif 4`, `Source Sans 3`, `Noto Sans Bengali`) | Clean clinical typography and crisp Bengali script rendering in `index.html`. |
| **3-Minute Film Rendering & Audio Pipeline** *(local production tooling, excluded from git via `.gitignore`)* | Python 3, Pillow (PIL), NumPy, SciPy, `edge-tts`, `websockets`, `imageio-ffmpeg`, FFmpeg (`libx264`, `aac`, `librubberband`), Headless Google Chrome / Edge (CDP), HTML5/SVG/Canvas, HarfBuzz (`Kalpurush` / `Nirmala UI`) | Sprite extraction & facial rigging, 30-FPS audio-driven lip-sync envelopes, procedural bansuri/piano/ambience score synthesis, Bengali subtitle rendering, and 1080p MP4 muxing. |

### 3. Planned AI, Optimization & Backend Architecture for Round 3 (Dec 11–20, 2026 Only — NOT Built in Round 1)

Designed to go **far beyond a basic AI prompt wrapper** (per Section 7.2) and strictly deferred until the Round 3 build window opens on **December 11, 2026 at 12:00 PM**:

| Layer | Planned Technology / Model (Dec 11–20 Only) | Role in ShasthoSetu |
| :--- | :--- | :--- |
| **Multi-Objective Optimization** | **Google OR-Tools** | Constraint-based Affordable Care Pathway & Emergency Coordination optimization (clinical suitability & urgency as hard constraints; cost, distance, and wait time optimized across medically appropriate options). |
| **Graph Healthcare Routing** | **NetworkX** | Referral network modeling, facility capability matching, and ambulance-to-hospital routing. |
| **Outbreak Anomaly Detection** | **Python ML (Scikit-learn / Isolation Forest & Time-Series Forecasting)** | Anonymized district-level symptom cluster anomaly detection and healthcare demand alerting for SDG 3.d. |
| **Prescription OCR** | **PaddleOCR / Tesseract OCR** | Structured digitization of printed/uploaded prescriptions feeding into verified pharmacy discovery and 9-point medication safety screening. |
| **Regional Voice & NLP Pipeline** | **Bangla/Regional Dialect ASR (e.g., Whisper fine-tuned for Bangla) + Deterministic Protocol Router** | Dialect-inclusive intake mapped to clinician-approved 5-tier triage and non-diagnostic navigation guardrails. |
| **Backend, Realtime & Database** | **Python FastAPI, PostgreSQL / Supabase (Row-Level Security RBAC), WebSockets / Supabase Realtime, Leaflet + OpenStreetMap** | Consent-scoped Shastho ID records, live bed/pharmacy/ambulance synchronization, audit logging, and geospatial maps. |

---

## License

This project is open-source under the [MIT License](./LICENSE) (Section 7.1). All intellectual property remains 100% owned by the team.
