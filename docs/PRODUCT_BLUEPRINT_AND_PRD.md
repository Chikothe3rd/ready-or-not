# Ready or Not — Product Blueprint & PRD

> This is the original plan. The app has since become simpler, so where the two differ, the [README](../README.md) is right.

> **From graduate to career-ready professional.**  
> **Version:** 1.2 (Phase 0 & 1 Implementation Sync — 14 Zambia Employers, Visual Concept Learning Lab, CV-Grounded AI Interviews & Minimal Geometric Logo)  
> **Date:** 2026-12-30  
> **Status:** Phase 0 & 1 Implemented (27-table Supabase SQL migrations ready under `supabase/migrations/`; awaiting Free Plan slot to link live Supabase project)  
> **v1.2 Additions:** Added 11 more Zambian employers (**Stanbic, FNB, Zanaco, BancABC, MTN, Airtel, PwC, Deloitte, EY, ZESCO, Zambian Breweries** = **14 total**); added **Visual Concept Learning Lab** (`/learn` + `learning_modules`, `learning_lessons`, `learning_progress` = **27 normalized tables**); added `attached_cv_doc_id` / `attached_cover_letter_doc_id` / `cv_context_text` / `cover_letter_context_text` to `interview_sessions` for CV & Cover Letter grounded AI interviews; adopted minimal symmetrical 4-quadrant geometric logo (`BrandLogo` + `icon.svg`).  
> **Primary Market:** Zambia (`ZM`) — Architected for Pan-African Expansion  
> **Target Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Vercel (Fluid Compute & AI Gateway) · Supabase (Postgres 17, Auth, Storage, Realtime)

---

## Table of Contents

1. [Executive Summary & Strategic Vision](#1-executive-summary--strategic-vision)
2. [Complete End-to-End User Journeys](#2-complete-end-to-end-user-journeys)
3. [Functional Specification of the Seven Core Systems](#3-functional-specification-of-the-seven-core-systems)
4. [System Architecture (Vercel + Supabase Unified Stack)](#4-system-architecture-vercel--supabase-unified-stack)
5. [Database Design & Security Model (Supabase Postgres 17)](#5-database-design--security-model-supabase-postgres-17)
6. [AI Assessment Methodology & Integrity Engine](#6-ai-assessment-methodology--integrity-engine)
7. [UX, Design System & Low-Bandwidth Resilience](#7-ux-design-system--low-bandwidth-resilience)
8. [End-to-End 7-Phase Development Roadmap & Verification Gates](#8-end-to-end-7-phase-development-roadmap--verification-gates)
9. [Vercel + Supabase Provisioning & Deployment Blueprint](#9-vercel--supabase-provisioning--deployment-blueprint)
10. [Approval Checklist Before Phase 0 Execution](#10-approval-checklist-before-phase-0-execution)

---

## 1. Executive Summary & Strategic Vision

### 1.1 Brand & Positioning

- **Brand Name:** **Ready or Not**
- **Tagline:** *From graduate to career-ready professional.*
- **Positioning Statement:** *"We don't just help graduates find jobs. We prepare them to compete, perform and succeed when opportunities come."*
- **Product Category:** Candidate-first Graduate Career Readiness Platform featuring **company-specific recruitment simulations**, **standalone targeted skill training**, and **discipline-tailored preparation journeys**.

### 1.2 The Core Insight

Generic interview-question websites fail university graduates because real employers run distinct multi-stage selection funnels **and** evaluate candidates differently depending on their degree background and discipline. **Ready or Not** combines two complementary training modes inside one focused graduate platform:

1. **Full Flagship Company Simulation Journeys** — end-to-end multi-stage pipelines modeled on real employer recruitment processes (Access Bank Zambia ELTP, IDC 2027 Junior Analyst, KoBold Metals Zambia 2027 Graduate Internship).
2. **Standalone Targeted Skill & Stage Training** — graduates can jump directly into any individual module on demand (**Aptitude Testing**, **Psychometric Testing**, **Essay Writing**, **Technical Assessment Centre**, **Screening Interview**, **Panel Interview**, **Final Interview**, or **Personal Statement Defence**), without being locked inside a full company run.

Every journey and standalone practice session is automatically **tailored to the graduate's chosen discipline and background** — for example, **Business Administration**, **Information Technology (IT)**, **Software Engineering**, **Marketing**, **Economics**, **Banking & Finance**, or **Mining / Geology / AI & Data**.

#### Researched Flagship Benchmarks (Zambia)

| Organisation | Programme | Sector | Published Selection Stages & Requirements | Notable Signal / Policy | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Access Bank Zambia** | Entry Level Training Programme (ELTP) | Banking | 1. Online application<br>2. Written test<br>3. Open day with interactive activities<br>4. Psychometric assessment<br>5. Essay writing<br>6. Panel interview<br>7. Final interview with Head of HR<br>8. Training school offer | Heavy emphasis on **written communication (essay)**, **group/open-day behaviour**, and **multi-tier interviewing** culminating with Head of HR. | [Access Bank Zambia Recruitment Process](https://zambia.accessbankplc.com/careersold/recruitment-process) |
| **Industrial Development Corporation (IDC)** | 2027 Junior Analyst Graduate Trainee Programme | Investment / Development Finance | 1. Online application (CV, cover letter, qualifications, NRC)<br>2. Aptitude testing<br>3. Psychometric assessments<br>4. Screening interviews<br>5. Final interviews<br>6. Final selection | **2025 Funnel Benchmark:** 500+ applicants → **136** aptitude shortlist (~27%) → **50** screening interviews (~10%) → **20** final interviews (~4%) → **10** selected (~2%). | [2027 IDC Advert](https://www.idc.co.zm/jobs/2027-idc-graduate-trainee-program-junior-analyst/) · [IDC 2025 Account](https://www.idc.co.zm/idc-graduate-trainee-programme-a-commitment-towards-human-capital-development-in-zambia/) |
| **KoBold Metals Zambia** | 2027 Graduate Internship Programme | Mining / AI | 1. CV & academic transcripts<br>2. Degree certificate or confirmation of completion<br>3. Grade 12 certificate<br>4. Personal statement (≤1,000 words: motivation, problem-solving, AI & innovation, intellectual curiosity, initiative)<br>5. Oral defence of personal statement responses | **Strict Anti-AI Policy:** Explicitly prohibits generative AI from formulating, drafting, or refining the personal statement. Candidates must **defend** their claims under questioning. | [Official KoBold Internship Advert](https://job-boards.greenhouse.io/zambold/jobs/4766528005) |

### 1.3 Geographic Strategy: Zambia-First, Pan-African by Design

- **Launch Focus (`ZM`):** Built specifically for university graduates and early-career job seekers across Zambia preparing for top Zambian banks, DFIs, telecoms, FMCGs, tech teams, audit firms, and mining-AI employers.
- **Pan-African Multi-Country Architecture (Day 1):**
  - Country-scoped records via ISO 3166-1 alpha-2 `country_code` (`ZM`, `KE`, `NG`, `ZA`, `GH`, `BW`, `TZ`).
  - Dynamic national-ID and secondary-qualification labels (e.g., Zambia: `NRC` + `Grade 12 Certificate`; extensible to Kenya: `National ID` + `KCSE`, Nigeria: `NIN` + `WAEC/NYSC`).
  - Currency-neutral numeric fields (`currency_code` e.g., `ZMW`, `USD`) and timezone-aware deadlines (`Africa/Lusaka` display default).

### 1.4 Independence & Ethics Disclaimer

All company-specific simulations on **Ready or Not** are **independent practice simulations** modeled strictly on publicly published recruitment information, job adverts, and official employer accounts. They are **not** official employer assessments, do not guarantee selection, and carry no implicit or explicit endorsement by Access Bank Zambia, IDC, KoBold Metals Zambia, or any listed organisation.

Every simulation view, PDF dossier, and application workspace displays this disclaimer clearly.

### 1.5 Platform Users & Focused Access Model (2 Roles Only)

In line with our streamlined v1.1 scope, **Ready or Not** has **no third-party multi-tenant portals**. There are strictly **two roles**:

| Role Key | User | Purpose & Access Scope |
| :--- | :--- | :--- |
| **`candidate`** *(default)* | University Graduates & Early-Career Professionals | Complete end-user experience: set discipline/background profile, browse opportunities, launch flagship company simulations, run standalone targeted skill/interview training, store private documents, draft applications under employer AI rules, and track Career Readiness Index (CRI) progress. *(Institution name is stored as simple text on `profiles.university_name` for CV/context — not a separate institutional account.)* |
| **`admin`** *(Owner Admin Portal)* | Platform Owner / Founder | Single-owner portal at `/admin` to manage organisations, graduate programmes, deadlines, official sources, AI writing policies, discipline tracks, simulation templates, assessment item banks, and inspect platform audit and AI usage logs. |

---

## 2. Complete End-to-End User Journeys

### 2.1 The 7-Stage Graduate Readiness Loop

```mermaid
flowchart LR
    S1["1. Set Background & Discipline"] --> S2["2. Choose Company Sim or Skill Drill"]
    S2 --> S3["3. Prepare Application (AI-Safe)"]
    S3 --> S4["4. Aptitude, Psychometric & Tech Tests"]
    S4 --> S5["5. Screening, Panel & Final Interviews"]
    S5 --> S6["6. Defend Claims & Reasoning"]
    S6 --> S7["7. Evaluate Readiness (CRI)"]
    S7 -->|"Remediation Plan"| S3
    S7 -->|"Weak Stage Retry"| S4
    S7 -->|"Targeted Interview Drill"| S5
```

### 2.2 Core Graduate Journey (`candidate`)

1. **Onboarding & Background Profiling:** Candidate signs in (email/password or magic link via Supabase Auth) and sets:
   - **Primary Discipline Track** (e.g., *Business Administration*, *Information Technology*, *Software Engineering*, *Marketing*, *Economics*, *Banking & Finance*, *Mining / Geology / AI*).
   - Optional secondary skills, university name (plain text), degree class, graduation year, country (`ZM`), and short background summary.
2. **Choose Preparation Mode (Dual Entry):**
   - **Path A — Flagship Company Simulation:** Select a real employer blueprint (e.g., Access Bank ELTP, IDC 2027 Junior Analyst, KoBold Metals 2027 Internship) and progress stage by stage.
   - **Path B — Discipline-Tailored Journey:** Launch a personalized multi-stage roadmap auto-structured around the candidate's degree and background (e.g., *Software Engineering Readiness Journey* or *Marketing Graduate Journey*).
   - **Path C — Standalone Targeted Training (`/train`):** Jump directly into any single skill module on demand — Aptitude Test, Psychometric SJT, Technical Assessment Centre, Essay Practice, Screening Interview, Panel Interview, Final Interview, or Personal Statement Defence.
3. **Understand Requirements & Odds:** View eligibility checks, required documents (CV, Cover Letter, Transcripts, Degree Certificate, Grade 12 Certificate, NRC), published funnel selectivity (e.g., IDC 2025: ~27% shortlist, ~2% selected), and the explicit AI-policy banner.
4. **Prepare Application:** Upload supporting PDFs/DOCX files to the private Document Vault and write drafts inside the Application Studio (enforcing word counts and employer AI rules).
5. **Complete Assessments:** Take timed Numerical, Verbal, Logical, and Abstract aptitude tests, Psychometric SJTs, essays, and discipline-specific **Technical Assessment Centre** challenges.
6. **Attend Simulated Interviews & Defend Answers:** Experience discipline-tailored Screening, Technical, Panel, and Final interviews — plus adversarial Personal Statement Defence — with streaming feedback and pushback on weak or memorized answers.
7. **Review Readiness Report & Remediate:** Receive an updated **Career Readiness Index (CRI 0–100)** covering both **Programme Readiness** and **Discipline Track Readiness**, along with a prioritized 7-day / 30-day action plan.

### 2.3 Background & Discipline-Tailored Journeys (Core Differentiator)

A graduate selecting **Software Engineering** should not receive the same technical assessment, SJT scenarios, or interview questions as a graduate selecting **Marketing**, **Economics**, or **Business Administration**.

#### Launch Discipline Tracks (7 Core Tracks)

| Discipline Track | Slug | Core Technical Assessment Focus | Contextualised Interview & SJT Emphasis |
| :--- | :--- | :--- | :--- |
| **Business Administration** | `business-admin` | Commercial operations, KPI & margin analysis, project prioritisation, basic financial literacy, strategy cases | Stakeholder conflict, resource allocation, leadership trade-offs, operational execution |
| **Information Technology (IT)** | `information-technology` | Enterprise systems, networking & cloud fundamentals, cybersecurity hygiene, databases, IT support triage | Incident escalation, uptime vs. security trade-offs, cross-team technical communication |
| **Software Engineering** | `software-engineering` | Data structures & problem solving, API/system design, SQL, debugging, code-review & testing trade-offs | Architecture choices, failure-mode debugging, technical debt, defending project decisions |
| **Marketing** | `marketing` | Go-to-market planning, brand positioning, digital funnel metrics (CAC/LTV/CTR/ROAS), campaign ROI cases | Zambian consumer insight, budget allocation, brand ethics, campaign post-mortems |
| **Economics** | `economics` | Macro/micro reasoning, Zambian fiscal & monetary policy, elasticity/GDP/inflation data interpretation, project appraisal | Evidence-based policy defence, data uncertainty, development & investment trade-offs |
| **Banking & Finance / Accounting** | `banking-finance` | Financial statements, credit risk basics, KYC/AML, retail & corporate banking economics, NPV/IRR | Fiduciary ethics, compliance pressure, customer relationship judgement *(maps directly to Access Bank ELTP & IDC)* |
| **Mining, Geology, Engineering & AI/Data** | `mining-geology-ai` | Geological sampling uncertainty, applied ML validation & data leakage, quantitative reasoning, engineering safety | First-principles problem solving, AI limitations on noisy data, safety-first judgement *(maps directly to KoBold Metals)* |

#### Personalisation Matrix Across All 7 Systems

| System | How Discipline & Background Tailor the Experience |
| :--- | :--- |
| **1. Opportunity Intelligence** | Highlights and ranks programmes accepting the candidate's `primary_discipline_id` alongside multi-discipline graduate trainee tracks. |
| **2. Application Studio** | Surfaces discipline-appropriate CV checklists, competency keywords, and cover-letter structure prompts — **while strictly enforcing employer AI-prohibition locks**. |
| **3. Aptitude Academy** | Mixes core graduate aptitude tests with discipline-relevant numerical/verbal stimuli (e.g., campaign ROI tables for Marketing, latency/throughput charts for IT/SWE, macro tables for Economics). |
| **4. Psychometric Lab** | Prioritises workplace SJT dilemmas reflecting real scenarios in the candidate's field (e.g., production outage escalation for IT, brand integrity for Marketing, fiduciary duty for Economics/Banking). |
| **5. Technical Assessment Centre** | Routes directly to the candidate's discipline track (MCQ + mini data-case + rubric-graded short responses) with optional cross-training into any other track. |
| **6. Virtual Interview Centre** | Injects `discipline_track` + candidate `background_summary` into Screening, Technical, Panel, and Final interview system prompts, probing depth and domain accuracy. |
| **7. Career Readiness Engine** | Tracks **two separate CRI views**: **Discipline Track Readiness** (e.g., *Software Engineering Readiness*) and **Company Simulation Readiness** (e.g., *IDC Junior Analyst Readiness*). |

### 2.4 Flagship Company-Specific Simulation Journeys

#### A. Access Bank Zambia — ELTP Simulation (`Banking`)

| Stage | Simulation Mode | Time / Format | Pass / Readiness Benchmark |
| :--- | :--- | :--- | :--- |
| 1. Online Application | Document checklist + profile eligibility check | Self-paced | 100% mandatory documents ready + eligibility confirmed |
| 2. Written Test | Numerical, verbal & banking-awareness timed test | 30 min · 25 items | ≥ 70% accuracy, balanced pace |
| 3. Open Day Activities | Interactive group/teamwork case SJT simulation | 20 min · 6 multi-step scenarios | ≥ 70% alignment on collaboration, leadership & customer focus |
| 4. Psychometric Assessment | Banking integrity, compliance & workplace traits | 15 min · 20 items | Strong integrity & resilience profile |
| 5. Essay Writing | Timed banking/economy/ethics essay (400–600 words) | 30 min · Rubric-scored | ≥ 3.0 / 4.0 across structure, logic, commercial awareness & clarity |
| 6. Panel Interview | Multi-persona AI panel (HR Lead + Branch Ops + Risk Manager) | 15 min · 8–10 turns | ≥ 3.0 / 4.0 overall, coherent trade-off justification |
| 7. Final Interview (Head of HR) | Executive fit, motivation & career longevity interview | 10 min · 5–6 turns | ≥ 3.2 / 4.0 on authenticity, composure & bank alignment |
| 8. Offer Readiness Review | Consolidated ELTP Readiness Dossier & Offer Readiness Band | Instant report | Target CRI ≥ 80 ("Competitive / Interview-Ready") |

#### B. IDC — 2027 Junior Analyst Graduate Trainee Simulation (`Investment / DFI`)

| Stage | Simulation Mode | Time / Format | Pass / Readiness Benchmark |
| :--- | :--- | :--- | :--- |
| 1. Online Application | Checklist enforcing **CV, Cover Letter, Qualifications & NRC** | Self-paced | All 4 required documents verified in vault |
| 2. Aptitude Testing | High-selectivity numerical (financial ratios, growth %, FX), verbal & logical | 35 min · 30 items | **IDC 2025 Benchmark Bar:** Top ~27% equivalent (≥ 75% accuracy + target pace) |
| 3. Psychometric Assessment | Public-sector ethics, fiduciary duty, analytical objectivity SJTs | 15 min · 16 items | ≥ 72% alignment on governance & integrity |
| 4. Screening Interview | Structured HR + Investment Analyst screening | 12 min · 6–8 turns | Top ~10% funnel benchmark readiness (≥ 3.0 / 4.0) |
| 5. Final Interview | Senior Investment Committee case & motivation defence | 18 min · 8–10 turns | Top ~4% → 2% bar: sharp quantitative & Zambian SOE/sector reasoning (≥ 3.2 / 4.0) |
| 6. Selection Readiness Review | Full IDC Funnel Comparison Report (where you stand vs. 500 → 136 → 50 → 20 → 10) | Instant report | Target CRI ≥ 82 |

#### C. KoBold Metals Zambia — 2027 Graduate Internship Simulation (`Mining / AI`)

| Stage | Simulation Mode | Time / Format | Pass / Readiness Benchmark |
| :--- | :--- | :--- | :--- |
| 1. Document Readiness | Checklist: **CV, Academic Transcripts, Degree Certificate / Completion Letter, Grade 12 Certificate** | Self-paced | 100% documents tagged & validated |
| 2. Personal Statement Studio (**AI-Locked**) | Hard 1,000-word editor with **generative AI drafting/rewriting strictly disabled**. Provides structural rubric, curiosity prompts & originality attestation checkbox. | Self-paced · ≤ 1,000 words | All 5 themes addressed (motivation, problem-solving, AI & innovation, curiosity, initiative) + signed attestation |
| 3. Technical & Problem-Solving Assessment | Track-selectable quantitative, geology/data reasoning & AI limitations assessment | 30 min · Mixed MCQ + short case | ≥ 70% mastery, clear understanding of data uncertainty |
| 4. Personal Statement Defence (**Flagship**) | Adversarial AI interviewer parses submitted statement into atomic claims and probes technical decisions, failure modes, and AI-on-geology limitations | 20 min · 8–12 turns with follow-up challenges | ≥ 3.2 / 4.0 on Ownership, First-Principles Reasoning & Adaptability Under Pushback |
| 5. Internship Readiness Review | Claim-by-claim Defence Audit + Improvement Plan | Instant report | Target CRI ≥ 80 with zero undefended claims |

### 2.5 Owner Admin Journey (`admin` — `/admin`)

1. Owner signs in with their `admin`-flagged account (enforced server-side and via Postgres RLS).
2. Creates, edits, verifies, or archives **Organisations**, **Graduate Programmes**, stage blueprints, deadlines, official source URLs, and **AI Writing Policies**.
3. Manages **Discipline Tracks** (competencies, recommended stage plans, interview focus instructions).
4. Curates **Simulation Templates** (`company_programme` and `discipline_journey`) and **Assessment Banks / Items** (aptitude, SJT, essay prompts, technical tracks).
5. Reviews platform health, AI Gateway vs. deterministic fallback ratio, total simulation runs, and `audit_events` (including AI-policy block logs).

---

## 3. Functional Specification of the Seven Core Systems

### System 1: Opportunity Intelligence

- **Purpose:** Structured, continuously verified database of graduate trainee programmes, internships, and entry-level roles.
- **Core Capabilities:**
  - Filterable catalogue (country, sector, employer, eligible discipline track, deadline window, AI writing policy, simulation availability).
  - Detailed programme page with structured `programme_stages`, `programme_requirements`, `programme_sources` (official URL + `last_verified_at` timestamp), and optional funnel metrics JSON.
  - Automated eligibility matcher comparing candidate profile (`primary_discipline_id`, `degree_field`, `graduation_year`, `country_code`) to programme rules (`eligible`, `partial_match`, `missing_info`, `ineligible`).
  - Bookmark / target-programme tracking and deadline countdown alerts (30d, 7d, 48h).
- **Acceptance Criteria:**
  - Every seeded programme cites at least one official source URL and a `last_verified_at` date.
  - Seeded MVP catalogue includes Access Bank Zambia ELTP, IDC 2027 Junior Analyst, KoBold Metals Zambia 2027 Graduate Internship, plus 3–5 additional Zambian graduate programmes to cover diverse disciplines.
- **Edge Cases:** Closed/expired deadlines automatically show `"Archived — Practice Still Available"` so graduates can prepare for the next cycle without confusion.

### System 2: Application Studio

- **Purpose:** Prepare employer-ready documents while enforcing employer-specific AI rules.
- **Core Capabilities:**
  - **Private Document Vault:** Upload/manage PDF & DOCX files in Supabase Storage (`candidate-documents` private bucket, max 10 MB/file, MIME + extension validated), tagged by type (`cv`, `cover_letter`, `transcript`, `degree_certificate`, `grade_12_certificate`, `nrc_national_id`, `other`).
  - **Requirement Checklist Engine:** Maps vault documents directly to a programme's required document list and calculates completeness %.
  - **Draft Editor with Version History:** Clean editor for Cover Letters, Motivational Letters, Essays, and Personal Statements with live word count, hard cap enforcement (e.g., 1,000 words for KoBold), and manual/autosaved revision snapshots.
  - **Discipline Guidance:** Shows discipline-tailored rubric prompts (e.g., highlighting shipped systems/metrics for Software Engineering, campaign ROI for Marketing, policy framing for Economics) whenever AI policy permits.
  - **Dynamic AI Policy Enforcement Engine:**

| Policy Level | UI Behaviour | Backend API Behaviour | Allowed Coaching Aids |
| :--- | :--- | :--- | :--- |
| `allowed` | AI Brainstorm, Outline & Review tools enabled with clear transparency banner | `/api/applications/assist` returns structured feedback & drafting suggestions | Full coaching, structural critique, editing ideas |
| `feedback_only` | AI Drafting/Rewriting buttons hidden; Critique-only mode active | Server rejects `mode=generate|rewrite` with HTTP `403` (`AI_DRAFTING_DISABLED`) | Rubric feedback, clarity notes, grammar highlights (no rewritten prose) |
| `strictly_prohibited` (e.g., KoBold) | Amber/Crimson locked-policy banner; ALL generative AI editor actions removed; requires **Originality Attestation** before defence interview | Server hard-blocks ALL writing-assistance endpoints with HTTP `403` (`AI_ASSISTANCE_PROHIBITED_BY_EMPLOYER_POLICY`) and logs attempt in `audit_events` | Plain-text rubric checklist, self-reflection questions, word count & structure timer, and post-draft **Oral Defence Simulation** |

- **Edge Cases:** Switching a draft between programmes cannot bypass a stricter AI policy; a draft imported into a `strictly_prohibited` workspace inherits the locked status and requires attestation.

### System 3: Aptitude Academy

- **Purpose:** Build timed speed and accuracy across graduate recruitment aptitude domains — accessible inside company simulations **or** as standalone drills at `/train/aptitude`.
- **Domains:** `numerical`, `verbal`, `logical`, `abstract` (SVG pattern/sequence items in Phase 3+).
- **Difficulty Tiers:** `foundation`, `graduate`, `competitive`.
- **Core Capabilities:**
  - Server-authoritative timer (`started_at`, `expires_at` computed server-side; client renders synchronized countdown and auto-submits cleanly on expiry or reconnect).
  - Distractor-safe delivery: API never sends `correct_option_index` or `explanation` to the browser until after submission.
  - Post-attempt diagnostics: raw score, accuracy %, average seconds per question, pacing chart (rushed vs. stuck items), worked step-by-step explanations, and company-calibrated shortlist comparison (e.g., *"IDC 2025 shortlist proxy threshold: 75%"*).
- **Edge Cases:** Page refresh or brief mobile network drop resumes the in-progress attempt without resetting the timer or losing saved responses.

### System 4: Psychometric Lab

- **Purpose:** Train graduates on Situational Judgement Tests (SJTs) and workplace behavioural expectations — accessible inside simulations **or** standalone at `/train/psychometric`.
- **Core Capabilities:**
  - **SJT Format:** Realistic workplace scenario + 4–5 options; candidate selects **Most Effective** and **Least Effective** action (scored on an anchored distance matrix against competency keys).
  - **Discipline & Sector Scenarios:** Tailored workplace dilemmas across Business Admin, IT, Software Engineering, Marketing, Economics, Banking compliance (Access Bank), fiduciary governance (IDC), and safety/honesty in mining AI (KoBold).
  - **Competency Profile:** Tracks scores across 6 dimensions: `Integrity`, `Analytical Rigour`, `Resilience`, `Collaboration`, `Commercial Awareness`, and `Initiative / Ownership`.
- **Edge Cases:** Emphasizes coaching ("why this choice aligns with sound judgement") rather than claiming clinical psychological diagnosis.

### System 5: Technical Assessment Centre

- **Purpose:** Dedicated, discipline-specific technical assessment hub (`/train/technical` and embedded within company/discipline journeys).
- **Launch Tracks (7 Disciplines):**
  1. **Business Administration** (KPIs, margin/break-even cases, operational prioritisation, stakeholder management).
  2. **Information Technology (IT)** (networking, cloud/virtualisation basics, security/incident response, SQL & systems support).
  3. **Software Engineering** (algorithms & complexity, API/database design, debugging, code quality, testing trade-offs).
  4. **Marketing** (funnel metrics, segmentation, positioning, campaign ROI calculations, digital channels).
  5. **Economics** (macro/micro analysis, Zambian inflation/FX/fiscal policy cases, data & chart interpretation, NPV/cost-benefit).
  6. **Banking & Finance / Accounting** (credit risk basics, KYC/AML, financial statements, corporate & retail banking).
  7. **Mining, Geology, Engineering & AI/Data** (sampling uncertainty, ML bias/validation, data leakage, exploration workflows, safety).
- **Question Formats:** Technical MCQs, mini data-case tables, scenario troubleshooting, and rubric-graded short structured responses (AI Gateway with deterministic keyword/concept fallback).
- **Cross-Training Support:** Graduates default to their primary discipline track but can take any other technical track anytime to broaden eligibility for multi-discipline graduate programmes.

### System 6: Virtual Interview Centre

- **Purpose:** Realistic, adaptive recruitment interviews tailored to the candidate's discipline, background, and optional target company — available inside simulations **or** standalone at `/train/interviews`.
- **Four Interview Modes:**
  1. **Screening Interview (HR / Initial Fit):** Background walk-through, motivation, discipline alignment, career clarity.
  2. **Technical Interview:** Discipline-specific conceptual reasoning, quantitative walk-throughs, edge-case & failure probing.
  3. **Multi-Persona Recruitment Panel:** Distinct interviewer personas taking turns in one session (e.g., *Head of HR*, *Operations / Hiring Manager*, *Technical Lead*), each tagged with name, role, and probing focus.
  4. **Final Interview / Personal Statement Defence:** Executive fit & high-stakes judgement interview **or** KoBold-style statement defence ingesting the candidate's written statement, extracting 4–6 claims, and systematically stress-testing them.
- **Standalone Mode Configuration:** Before starting a standalone interview, the candidate selects: `Mode` (`screening` | `technical` | `panel` | `final` | `statement_defence`), `Discipline Track` (defaults to profile), optional `Target Company / Role Context`, and `Difficulty` (`foundation` | `graduate` | `competitive`).
- **Real-Time & Connectivity Roadmap:**
  - **MVP (Phase 5):** Streaming text turns via Vercel AI SDK + optional browser Speech-to-Text (`Web Speech API` where supported) so it runs smoothly on Zambian mobile networks.
  - **Enhancement (Phase 5+):** Live bidirectional voice/video interview mode using WebRTC / Gemini Live API or Vercel Functions WebSockets.
- **Edge Cases:** Empty/one-word answers trigger realistic interviewer pushback; session pauses cleanly if connection drops and resumes from persisted `interview_turns`.

### System 7: Career Readiness Engine

- **Purpose:** Convert every document check, assessment attempt, technical case, and interview into an interpretable **Career Readiness Index (CRI, 0–100)** and concrete improvement plan.

#### Composite CRI Weighting Formula

| Pillar | Weight | Data Sources |
| :--- | :---: | :--- |
| Eligibility & Application Completeness | **15%** | Verified vault documents vs. target requirements + draft word-count/structure checks |
| Aptitude Speed & Accuracy | **20%** | Weighted average of `numerical`, `verbal`, `logical`, `abstract` adjusted for target pace |
| Psychometric & SJT Alignment | **15%** | Most/least effective SJT distance scores across core workplace competencies |
| Technical Mastery | **20%** | Discipline track MCQ, data-case interpretation & short-response rubric scores |
| Interview & Defence Rigour | **20%** | Mean rubric score across completed Screening, Technical, Panel, Final & Statement Defence sessions |
| Integrity & Practice Consistency | **10%** | Attestation completion, multi-stage progression, revision follow-through |

#### Readiness Scope Views

- **Global Graduate Readiness:** Roll-up across all candidate activity.
- **Discipline Track Readiness:** Tailored score against the candidate's chosen discipline (e.g., *Marketing Readiness*, *Software Engineering Readiness*).
- **Company Simulation Readiness:** Score calibrated to a specific flagship programme (e.g., *IDC Junior Analyst Readiness*).

#### Readiness Bands

- **`0–49` — Not Yet Ready:** Significant foundational gaps; focus on core drills and missing documents before applying.
- **`50–69` — Building Readiness:** On the right track; targeted weakness sprints recommended in 1–2 priority pillars.
- **`70–84` — Competitive:** Strong readiness against typical graduate shortlisting bars (e.g., IDC aptitude shortlist tier).
- **`85–100` — Interview-Ready:** High consistency across written, analytical, technical, and oral defence benchmarks.

- **Missing-Data Handling:** Until a candidate completes a pillar, its contribution is shown as `"Pending"` with an explicit **Coverage %** badge (never silently inflated or misrepresented as 100%).
- **Actionable Remediation Plan:** Generates prioritized 7-day quick-win tasks and 30-day mastery goals linking directly to the matching standalone training room or simulation stage.

---

## 4. System Architecture (Vercel + Supabase Unified Stack)

### 4.1 High-Level Architecture Diagram

```mermaid
flowchart TD
    User["Graduate Candidate & Owner Admin Browser / Mobile PWA"]
    Vercel["Vercel Platform (Node.js 26 LTS · Fluid Compute · vercel.ts)"]
    NextApp["Next.js App Router (SSR Pages + Server Actions + Route Handlers)"]
    AuthSSR["@supabase/ssr Cookie Auth & Role Middleware"]
    AIMod["AI Orchestrator & Policy Gate (src/lib/modules/ai)"]
    AIGW["Vercel AI Gateway (VERCEL_OIDC_TOKEN)"]
    GeminiFlash["google/gemini-2.5-flash (Streaming Interviews)"]
    GeminiPro["google/gemini-2.5-pro (Rubric Evaluation)"]
    Fallback["Deterministic Fallback Engine (Offline / Zero-Key Safe)"]
    Supa["Supabase Project: ready-or-not (eu-west-1)"]
    PG["Postgres 17 + RLS + Indexes"]
    SupaAuth["Supabase Auth"]
    SupaStorage["Supabase Storage (candidate-documents private bucket)"]
    Schedules["Vercel Schedules (Deadline Alerts & Source Verification)"]

    User --> Vercel
    Vercel --> NextApp
    NextApp --> AuthSSR
    NextApp --> AIMod
    AuthSSR --> SupaAuth
    NextApp --> PG
    NextApp --> SupaStorage
    AIMod -->|"Primary"| AIGW
    AIGW --> GeminiFlash
    AIGW --> GeminiPro
    AIMod -->|"Fallback / Outage"| Fallback
    Schedules --> NextApp
```

### 4.2 Why Unified Next.js + Vercel + Supabase

The original concept proposed separate services (Next.js + NestJS + Prisma + standalone Python microservice). For **Ready or Not**, we refine this into a **modular monolith on Next.js App Router + Vercel Fluid Compute + Supabase Postgres 17**:

| Architectural Concern | Original Multi-Service Concept | Refined Unified Architecture | Why It Wins |
| :--- | :--- | :--- | :--- |
| **Deployment & Ops** | 3–4 separate hosts, CORS, separate deploys | Single Vercel project (`vercel.ts`) + single Supabase project | Zero cold-sync bugs, atomic preview deployments per PR, lowest cost on Hobby/Free tiers. |
| **Domain Boundaries** | NestJS modules | Strict internal service modules under `src/lib/modules/*` (`opportunities`, `disciplines`, `applications`, `assessments`, `interviews`, `readiness`, `ai`, `admin`) | Identical modularity and testability; cleanly extractable later if scale demands. |
| **Database Access & Security** | Prisma (bypasses RLS by default via superuser connection) | `@supabase/supabase-js` + `@supabase/ssr` + SQL migrations + `supabase gen types` | Native Postgres **Row-Level Security (RLS)** enforces candidate/owner isolation right at the database layer. |
| **Runtime & Streaming** | Custom Node server | Default **Node.js 26 LTS** runtime on **Vercel Fluid Compute** (300s default timeout; native SSE & streaming responses; **no** deprecated Edge runtime) | Supports long-running interview evaluations and token streaming with full Node.js APIs and instance reuse. |
| **Future Python Intelligence** | Separate FastAPI/Flask service | Optional **Vercel Python 3.12–3.14 Functions** / **Vercel Services** inside the same repo (Phase 6+ if Item Response Theory or statistical psychometrics are added) | No upfront ops overhead, zero rework path when advanced Python analytics are needed. |
| **Observability** | External APM | Vercel **Custom Metrics** (`metric()` from `@vercel/functions`) recording AI latency, assessment completion, and fallback activation | Built-in low-cardinality metrics; safe no-op outside Vercel during local dev. |

### 4.3 Repository Structure (Planned — To Be Scaffolded After Approval)

```text
ready-or-not/
├── vercel.ts                          # Typed Vercel config (@vercel/config/v1) + schedules
├── docs/
│   └── PRODUCT_BLUEPRINT_AND_PRD.md   # This document
├── supabase/
│   ├── migrations/                    # Versioned SQL migrations (schema, RLS, storage, seeds)
│   └── seed.sql                       # Discipline tracks, Zambia flagship programmes & banks
└── src/
    ├── app/
    │   ├── (marketing)/               # Landing page, discipline preview, independence policy
    │   ├── (auth)/                    # Login, signup, magic link callback, onboarding
    │   ├── (app)/
    │   │   ├── dashboard/             # Candidate readiness & tailored journey command centre
    │   │   ├── opportunities/         # Browse & programme blueprint detail pages
    │   │   ├── simulations/           # Company simulations & discipline-tailored journey runs
    │   │   ├── train/                 # Standalone targeted skill & interview training hub
    │   │   │   ├── aptitude/          # Numerical, verbal, logical, abstract drills
    │   │   │   ├── psychometric/      # SJTs & workplace competency profiling
    │   │   │   ├── technical/         # Technical Assessment Centre (7 discipline tracks)
    │   │   │   ├── essays/            # Timed essay & written response practice
    │   │   │   └── interviews/        # Screening, Technical, Panel, Final & Defence drills
    │   │   ├── studio/                # Document vault, draft editor & AI-policy gate
    │   │   ├── readiness/             # CRI dossier (Global, Discipline, Programme) & plans
    │   │   └── admin/                 # Owner Admin Portal (role === 'admin' only)
    │   └── api/
    │       ├── opportunities/         # GET list, GET [slug], GET [slug]/eligibility
    │       ├── disciplines/           # GET tracks, PATCH candidate discipline profile
    │       ├── simulations/           # POST start (company or discipline), GET [id], PATCH stage
    │       ├── applications/          # Documents signed URLs, drafts CRUD, POST assist (policy-gated)
    │       ├── assessments/           # POST start attempt, PATCH save response, POST submit
    │       ├── interviews/
    │       │   ├── chat/route.ts      # Streaming AI interviewer (Node.js runtime, SSE)
    │       │   └── evaluate/route.ts  # Structured rubric grading (Output.object)
    │       ├── readiness/             # GET summary, POST recompute CRI, GET report
    │       └── admin/                 # Owner-only CRUD for programmes, tracks, banks & logs
    ├── components/                    # Accessible UI primitives & domain components
    └── lib/
        ├── supabase/                  # server.ts, client.ts, middleware.ts, database.types.ts
        ├── ai/                        # gateway.ts, prompts.ts, policy-gate.ts, fallback.ts
        ├── modules/                   # Pure business logic & Zod schemas per domain
        └── metrics.ts                 # @vercel/functions metric() helpers
```

---

## 5. Database Design & Security Model (Supabase Postgres 17)

Removing institutional multi-tenancy simplifies the schema to a clean, lean **24 normalized tables** across 7 domain groups — all using `uuid` primary keys (`gen_random_uuid()`), `timestamptz` timestamps, explicit check constraints, foreign keys, and targeted B-tree/partial indexes.

### 5.1 Core Entity-Relationship Diagram

```mermaid
erDiagram
    DISCIPLINE_TRACKS ||--o{ PROFILES : tailors
    DISCIPLINE_TRACKS ||--o{ SIMULATION_TEMPLATES : structures
    DISCIPLINE_TRACKS ||--o{ ASSESSMENT_BANKS : categorises
    DISCIPLINE_TRACKS ||--o{ INTERVIEW_SESSIONS : contextualises
    DISCIPLINE_TRACKS ||--o{ READINESS_SNAPSHOTS : measures

    PROFILES ||--o{ SIMULATION_RUNS : starts
    PROFILES ||--o{ CANDIDATE_DOCUMENTS : uploads
    PROFILES ||--o{ APPLICATION_WORKSPACES : owns
    PROFILES ||--o{ ASSESSMENT_ATTEMPTS : takes
    PROFILES ||--o{ INTERVIEW_SESSIONS : attends
    PROFILES ||--o{ READINESS_SNAPSHOTS : earns

    ORGANISATIONS ||--o{ PROGRAMMES : offers
    PROGRAMMES ||--o{ PROGRAMME_STAGES : defines
    PROGRAMMES ||--o{ PROGRAMME_REQUIREMENTS : requires
    PROGRAMMES ||--o{ PROGRAMME_SOURCES : cites
    PROGRAMMES ||--o{ SIMULATION_TEMPLATES : powers

    SIMULATION_TEMPLATES ||--o{ SIMULATION_RUNS : instantiates
    SIMULATION_RUNS ||--o{ SIMULATION_STAGE_RUNS : tracks

    APPLICATION_WORKSPACES ||--o{ APPLICATION_DRAFTS : versions
    APPLICATION_WORKSPACES ||--o{ INTEGRITY_ATTESTATIONS : records

    ASSESSMENT_BANKS ||--o{ ASSESSMENT_ITEMS : contains
    ASSESSMENT_BANKS ||--o{ ASSESSMENT_ATTEMPTS : grades
    ASSESSMENT_ATTEMPTS ||--o{ ASSESSMENT_RESPONSES : logs

    INTERVIEW_SESSIONS ||--o{ INTERVIEW_TURNS : records
    INTERVIEW_SESSIONS ||--o| INTERVIEW_EVALUATIONS : produces
```

### 5.2 Complete Table Catalogue (24 Tables)

| Group | Table Name | Key Columns & Purpose |
| :--- | :--- | :--- |
| **1. Identity & Tailoring** (2) | `profiles` | `id` (FK `auth.users`), `full_name`, `role` (`candidate`\|`admin`), `country_code`, `university_name text`, `degree_field`, `degree_class`, `graduation_year`, `primary_discipline_id` (FK `discipline_tracks`), `secondary_disciplines jsonb`, `background_summary text`, `target_sectors jsonb`, `created_at`, `updated_at` |
| | `discipline_tracks` | `id`, `slug` (`business-admin`, `information-technology`, `software-engineering`, `marketing`, `economics`, `banking-finance`, `mining-geology-ai`), `name`, `description`, `competencies_json jsonb`, `recommended_stage_plan_json jsonb`, `interview_focus_json jsonb`, `is_active boolean` |
| **2. Opportunity Intelligence** (5) | `organisations` | `id`, `slug`, `name`, `sector`, `country_code`, `website_url`, `logo_url`, `is_featured boolean` |
| | `programmes` | `id`, `organisation_id`, `slug`, `title`, `programme_type` (`graduate_trainee`\|`internship`\|`entry_level`), `eligible_discipline_slugs text[]`, `country_code`, `currency_code`, `status` (`open`\|`upcoming`\|`closed`\|`evergreen`), `opens_at`, `closes_at`, `ai_writing_policy` (`allowed`\|`feedback_only`\|`strictly_prohibited`), `ai_policy_notes`, `funnel_metrics jsonb`, `eligibility_rules jsonb`, `is_featured boolean`, `last_verified_at` |
| | `programme_stages` | `id`, `programme_id`, `stage_order integer`, `stage_type` (`application`\|`written_test`\|`open_day`\|`aptitude`\|`psychometric`\|`essay`\|`technical`\|`screening_interview`\|`panel_interview`\|`final_interview`\|`statement_defence`\|`offer`), `title`, `description`, `duration_minutes`, `pass_benchmark_pct numeric` |
| | `programme_requirements` | `id`, `programme_id`, `requirement_type` (`document`\|`academic`\|`identity`\|`essay_limit`\|`skill`), `code` (e.g., `nrc`, `grade_12_cert`, `transcript`, `personal_statement`), `label`, `is_mandatory boolean`, `constraints jsonb` (e.g., `{"max_words": 1000}`) |
| | `programme_sources` | `id`, `programme_id`, `source_title`, `source_url`, `source_type` (`official_advert`\|`recruitment_guide`\|`annual_account`), `verified_at` |
| **3. Simulations & Tailored Journeys** (3) | `simulation_templates` | `id`, `template_kind` (`company_programme`\|`discipline_journey`), `programme_id` (nullable), `discipline_track_id` (nullable), `slug`, `title`, `disclaimer_text`, `difficulty_level`, `estimated_minutes`, `stage_blueprint_json jsonb`, `is_active boolean` |
| | `simulation_runs` | `id`, `user_id`, `template_id`, `programme_id` (nullable), `discipline_track_id` (nullable), `status` (`in_progress`\|`completed`\|`abandoned`), `current_stage_order integer`, `overall_score numeric`, `readiness_band`, `started_at`, `completed_at` |
| | `simulation_stage_runs` | `id`, `simulation_run_id`, `user_id`, `programme_stage_id` (nullable), `stage_order integer`, `stage_type`, `status` (`locked`\|`ready`\|`in_progress`\|`passed`\|`needs_retry`), `score numeric`, `reference_id uuid` (links attempt/workspace/interview), `completed_at` |
| **4. Application Studio** (4) | `candidate_documents` | `id`, `user_id`, `document_type`, `title`, `storage_path`, `mime_type`, `byte_size integer`, `checksum_sha256`, `uploaded_at` |
| | `application_workspaces` | `id`, `user_id`, `programme_id`, `simulation_run_id`, `ai_policy_snapshot` (`allowed`\|`feedback_only`\|`strictly_prohibited`), `completeness_pct numeric`, `updated_at` |
| | `application_drafts` | `id`, `workspace_id`, `user_id`, `draft_type` (`cover_letter`\|`personal_statement`\|`essay`), `version integer`, `content_text`, `word_count integer`, `is_active boolean`, `created_at` |
| | `integrity_attestations` | `id`, `workspace_id`, `user_id`, `policy_version`, `statement_text`, `accepted_at`, `ip_hash` |
| **5. Assessments** (4) | `assessment_banks` | `id`, `slug`, `title`, `category` (`aptitude`\|`psychometric_sjt`\|`technical`\|`essay`), `domain` (`numerical`\|`verbal`\|`logical`\|`abstract`\|`sjt`\|`business_admin`\|`it`\|`software_engineering`\|`marketing`\|`economics`\|`banking_finance`\|`mining_ai`), `discipline_track_id` (nullable), `programme_id` (nullable), `difficulty_tier`, `time_limit_seconds`, `target_pace_seconds_per_item`, `is_standalone_enabled boolean` |
| | `assessment_items` | `id`, `bank_id`, `item_type` (`mcq`\|`sjt_best_worst`\|`short_response`\|`essay_prompt`), `prompt`, `stimulus_json jsonb`, `options_json jsonb`, `scoring_key_json jsonb`, `explanation`, `competency_tags text[]`, `is_active boolean` |
| | `assessment_attempts` | `id`, `user_id`, `bank_id`, `simulation_stage_run_id` (nullable for standalone drills), `status` (`in_progress`\|`submitted`\|`expired`), `started_at`, `expires_at`, `submitted_at`, `raw_score numeric`, `max_score numeric`, `accuracy_pct numeric`, `avg_seconds_per_item numeric` |
| | `assessment_responses` | `id`, `attempt_id`, `user_id`, `item_id`, `response_json jsonb`, `is_correct boolean`, `score numeric`, `elapsed_seconds integer`, `answered_at` |
| **6. Virtual Interviews** (3) | `interview_sessions` | `id`, `user_id`, `programme_id` (nullable for standalone drills), `discipline_track_id` (nullable), `simulation_stage_run_id` (nullable), `mode` (`screening`\|`technical`\|`panel`\|`final`\|`statement_defence`), `difficulty_level`, `personas_json jsonb`, `source_draft_id uuid` (for defence claims), `extracted_claims_json jsonb`, `ai_provider_mode` (`gateway`\|`fallback`), `status` (`active`\|`completed`\|`abandoned`), `started_at`, `completed_at` |
| | `interview_turns` | `id`, `session_id`, `user_id`, `turn_index integer`, `speaker_role` (`interviewer`\|`candidate`\|`system`), `persona_name`, `content_text`, `claim_ref_id`, `latency_ms integer`, `created_at` |
| | `interview_evaluations` | `id`, `session_id`, `user_id`, `overall_score numeric`, `axis_scores_json jsonb`, `evidence_quotes_json jsonb`, `strengths_json jsonb`, `weaknesses_json jsonb`, `evaluator_mode` (`gateway`\|`fallback`), `model_id`, `created_at` |
| **7. Readiness & Owner Admin Audit** (3) | `readiness_snapshots` | `id`, `user_id`, `scope` (`global`\|`programme`\|`discipline`), `programme_id` (nullable), `discipline_track_id` (nullable), `cri_score numeric`, `readiness_band`, `coverage_pct numeric`, `pillar_scores_json jsonb`, `computed_at` |
| | `improvement_plans` | `id`, `user_id`, `snapshot_id`, `horizon` (`7_day`\|`30_day`), `actions_json jsonb`, `completion_pct numeric`, `created_at` |
| | `audit_events` | `id`, `actor_user_id`, `event_type` (e.g., `ai_policy_block`, `attestation_signed`, `programme_updated`, `bank_item_edited`), `entity_type`, `entity_id`, `metadata_json jsonb`, `created_at` |

### 5.3 Representative Production SQL DDL & Performance Indexes

```sql
-- Discipline Tracks (Tailoring Engine)
create table public.discipline_tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  competencies_json jsonb not null default '[]'::jsonb,
  recommended_stage_plan_json jsonb not null default '[]'::jsonb,
  interview_focus_json jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Programmes (Opportunity Intelligence)
create table public.programmes (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  slug text not null unique,
  title text not null,
  programme_type text not null check (programme_type in ('graduate_trainee', 'internship', 'entry_level')),
  eligible_discipline_slugs text[] not null default '{}',
  country_code char(2) not null default 'ZM',
  currency_code char(3) not null default 'ZMW',
  status text not null check (status in ('open', 'upcoming', 'closed', 'evergreen')),
  opens_at timestamptz,
  closes_at timestamptz,
  ai_writing_policy text not null default 'allowed'
    check (ai_writing_policy in ('allowed', 'feedback_only', 'strictly_prohibited')),
  ai_policy_notes text,
  funnel_metrics jsonb not null default '{}'::jsonb,
  eligibility_rules jsonb not null default '{}'::jsonb,
  is_featured boolean not null default false,
  last_verified_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Partial composite index for fast Opportunity Intelligence catalogue filtering
create index idx_programmes_active_country_deadline
  on public.programmes (country_code, closes_at asc nulls last)
  where status in ('open', 'upcoming', 'evergreen');

-- GIN index for fast discipline-track opportunity matching
create index idx_programmes_disciplines_gin
  on public.programmes using gin (eligible_discipline_slugs);

-- Composite index for candidate simulation history
create index idx_simulation_runs_user_created
  on public.simulation_runs (user_id, started_at desc);

-- Index on FK for fast assessment grading & analytics joins
create index idx_assessment_responses_attempt_item
  on public.assessment_responses (attempt_id, item_id);

-- Candidate-owned draft RLS (initPlan-optimized)
alter table public.application_drafts enable row level security;

create policy "candidates_select_own_drafts"
  on public.application_drafts for select
  to authenticated
  using ( (select auth.uid()) = user_id );

create policy "candidates_insert_own_drafts"
  on public.application_drafts for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );

create policy "candidates_update_own_drafts"
  on public.application_drafts for update
  to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

-- Owner admin write policy on programmes (using app_metadata / role table, never user_metadata)
alter table public.programmes enable row level security;

create policy "public_read_programmes"
  on public.programmes for select
  to anon, authenticated
  using ( true );

create policy "admin_manage_programmes"
  on public.programmes for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );
```

### 5.4 Supabase Security & RLS Guardrails (Mandatory)

1. **RLS on Every Exposed Table:** All 24 tables in `public` have `ENABLE ROW LEVEL SECURITY` in the same migration that creates them.
2. **Explicit Role Targeting:** Always use `TO authenticated` / `TO anon` clauses. **Never** use deprecated `auth.role()`.
3. **No BOLA / IDOR:** `TO authenticated` alone is forbidden on candidate-owned tables; always pair with `(select auth.uid()) = user_id` (wrapped in scalar `select` for Postgres initPlan caching).
4. **Update Integrity:** Every `UPDATE` policy specifies **both** `USING` and `WITH CHECK` (plus a corresponding `SELECT` policy so updates never silently affect 0 rows).
5. **Safe Authorization Metadata:** Owner `admin` checks verify `public.profiles.role = 'admin'` (protected from self-escalation via column/policy restriction — candidates cannot update their own `role` column!) or `auth.jwt() -> 'app_metadata'` — **never** `user_metadata`.
6. **Public Read Scope:** Only curated non-PII catalogue tables (`discipline_tracks`, `organisations`, `programmes`, `programme_stages`, `programme_requirements`, `programme_sources`, `simulation_templates`) allow `TO anon, authenticated` `SELECT`.
7. **Item Answer-Key Protection:** `assessment_items.scoring_key_json` and `explanation` are **never** exposed directly via public Data API `SELECT`. Only a server-side Route Handler (or sanitized `security_invoker` view without answer columns) serves questions before submission.
8. **Views & Functions:** Any SQL view uses `CREATE VIEW ... WITH (security_invoker = true)`. Avoid `SECURITY DEFINER` in `public`.
9. **Private Storage Bucket (`candidate-documents`):**
   - Private bucket (not publicly readable); served strictly via short-lived signed URLs.
   - Folder-prefix RLS: `(storage.foldername(name))[1] = (select auth.uid())::text`.
   - Grant `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies on `storage.objects` so file **upserts** succeed cleanly.
10. **API Keys & Env Hygiene:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in `NEXT_PUBLIC_*` vars or browser code; use publishable keys on the client.
11. **Post-Migration Verification:** Run Supabase `get_advisors` / `supabase db advisors` after every migration and resolve every critical security/performance finding before deploying.

---

## 6. AI Assessment Methodology & Integrity Engine

### 6.1 AI Provider Architecture (Vercel AI SDK + Vercel AI Gateway)

- **SDK:** Vercel AI SDK (`ai`, `@ai-sdk/react`) — always checking bundled `node_modules/ai/docs/` at implementation time.
- **Primary Routing:** **Vercel AI Gateway** using `provider/model` IDs:
  - **Streaming Interviews & Follow-Up Probing:** `google/gemini-2.5-flash` (1M context, low latency, tool/structured-output capable, cost-effective for multi-turn simulations).
  - **Deep Rubric Evaluation & Essay Grading:** `google/gemini-2.5-pro` (high reasoning accuracy for anchored rubric evaluation and claim-defence audits).
  - **Auth:** Automatic `VERCEL_OIDC_TOKEN` on Vercel deployments; `AI_GATEWAY_API_KEY` for local development.
- **Structured Outputs:** Use `generateText()` with `Output.object({ schema })` (Zod-validated) — never deprecated `generateObject()` or `streamObject()`.
- **Client Chat UI:** Use `useChat` with `DefaultChatTransport({ api: '/api/interviews/chat' })` and render `message.parts` cleanly.
- **Discipline Context Injection:** Every interview and technical evaluation prompt receives structured context (`discipline_track.name`, `interview_focus_json`, candidate `background_summary`, optional `programme.title`, and `difficulty_level`) so a Marketing graduate, an Economics graduate, and a Software Engineering graduate each get sharply domain-accurate questioning.

### 6.2 Deterministic Fallback Engine (100% Resilience Guarantee)

When AI Gateway is unavailable, rate-limited, or running without an API key in local/offline evaluation:
- **Interview Fallback:** State-machine interviewer backed by curated **discipline-specific** and **employer-specific** question trees, persona templates, and keyword-triggered follow-ups.
- **Statement Claim Extractor Fallback:** Sentence/regex parser identifying action verbs (`built`, `led`, `designed`, `analysed`, `reduced`, `increased`), metrics (`%`, `ZMW`, `$`), and technical keywords to generate targeted defence probes.
- **Rubric Scorer Fallback:** Transparent length, structure, keyword-coverage, STAR-framework indicator (`situation`, `task`, `action`, `result`), and coherence scoring.
- **Transparency:** Every session and evaluation persists `ai_provider_mode` / `evaluator_mode` (`gateway` | `fallback`) and displays a subtle badge so candidates always know whether feedback was AI-assisted or rule-based.

### 6.3 Anti-Memorization & Personal Statement Defence Protocol (KoBold Model)

1. **Step 1 — Atomic Claim Extraction:** Parse the candidate's submitted statement (`application_drafts.content_text`) into 4–6 testable claims stored in `interview_sessions.extracted_claims_json`:
   - `claim_id`, `verbatim_excerpt`, `theme` (`motivation` | `problem_solving` | `ai_innovation` | `curiosity` | `initiative`), `probe_angle`.
2. **Step 2 — Adaptive Adversarial Probing:** Each turn tests depth rather than fluency:
   - *Technical Decision:* "You wrote X — why did you choose that approach over a simpler baseline?"
   - *Failure Mode:* "If that assumption failed on noisy Zambian geological data, how would you detect it early?"
   - *Quantitative Rigour:* "Walk me through the exact denominator behind that result."
   - *Boundary Check:* "Where would you *not* apply AI to mineral exploration?"
3. **Step 3 — 5-Axis Anchored Rubric Scoring (0–4 per axis, max 20 → scaled to 100):**

| Rubric Axis | 0–1 (Weak / Memorized) | 2 (Developing) | 3 (Strong / Graduate Bar) | 4 (Standout / Interview-Ready) |
| :--- | :--- | :--- | :--- | :--- |
| **Authenticity & Ownership** | Vague "we" statements; cannot recall specifics | Describes role at surface level | Clear personal decisions and constraints | Crisp ownership including mistakes & lessons |
| **First-Principles Reasoning** | Buzzwords without causal logic | Partially correct intuition | Sound step-by-step rationale | Explains trade-offs, assumptions & alternatives |
| **Technical Accuracy** | Conceptual errors or hand-waving | Mostly accurate with minor gaps | Accurate, grounded in discipline context | Sharp, nuanced, cites real limitations/data risks |
| **Adaptability Under Pushback** | Defensive, repeats script, or freezes | Partially updates stance | Calmly examines counter-scenario | Refines hypothesis logically in real time |
| **Communication Clarity** | Rambling, unstructured, unclear point | Understandable but wordy | Direct, structured, well-paced | Concise, executive-ready precision |

Every score includes at least one **verbatim transcript quote** as evidence.

### 6.4 Employer AI-Policy Enforcement & Integrity Verification

- Programme `ai_writing_policy` is copied as an immutable snapshot onto `application_workspaces.ai_policy_snapshot` when a workspace opens (upgraded automatically if an employer later tightens rules).
- Server middleware validates policy on every AI route **before** calling AI Gateway:
  - `strictly_prohibited` → Returns HTTP `403` JSON `{ error: 'AI_ASSISTANCE_PROHIBITED_BY_EMPLOYER_POLICY', policy: 'strictly_prohibited' }` and writes an `audit_events` entry.
- Integrity Attestation modal (checkbox + timestamped acknowledgement) must be signed before launching a Statement Defence simulation on a `strictly_prohibited` programme.

### 6.5 Fairness, Privacy & Anti-Bias Controls

- Strip direct PII (full name, email, NRC number, phone, street address) from prompts before sending candidate text to AI Gateway.
- Never score or penalise Zambian English idioms, university names, or demographic attributes; rubric prompts instruct evaluators strictly on reasoning, evidence, clarity, and structure.
- Uploaded NRC/transcript files are **never** fed into external LLM prompts unless a candidate explicitly requests a redacted CV/statement review on an `allowed` programme.

---

## 7. UX, Design System & Low-Bandwidth Resilience

### 7.1 Aesthetic Direction

**High-Trust Editorial-Modern Career Command Centre** — confident, calm, institutional yet energetic, avoiding generic SaaS neon gradients or noisy gamification.

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--ink-slate` | `#0F172A` | Primary headings, navigation rail, interview header |
| `--canvas-ivory` | `#FAF9F6` | Primary page canvas (warm, crisp, low eye fatigue) |
| `--surface-white` | `#FFFFFF` | Cards, assessment sheets, draft editor |
| `--accent-copper` | `#C26D2D` | Zambian Copper — primary brand CTAs, active stage markers |
| `--signal-emerald` | `#15803D` | Verified sources, passed benchmarks, "Interview-Ready" band |
| `--signal-amber` | `#B45309` | Upcoming deadlines, `feedback_only` AI policy notices |
| `--signal-crimson` | `#B91C1C` | `strictly_prohibited` AI lock badges, urgent deadlines (<48h) |
| `--border-stone` | `#E7E5E4` | Crisp hairline borders separating dense analytical views |

### 7.2 Typography Pairing

- **Display / Editorial Headings:** `Bricolage Grotesque` (or `Instrument Serif` for hero statements)
- **Body / UI:** `Plus Jakarta Sans`
- **Tabular Data, Timers, Funnel % & CRI Scores:** `IBM Plex Mono` (`font-variant-numeric: tabular-nums`)

### 7.3 Low-Bandwidth & Mobile-First Resilience (Zambia Context)

- **Design Baseline:** 360px mobile viewport first; clean collapsible sidebar on desktop (`≥1024px`).
- **Offline-Tolerant Draft Autosave:** Application Studio saves every 2 seconds to `localStorage` and syncs debounced snapshots to Supabase Postgres; shows explicit `"Saved locally · syncing…"` vs. `"Synced to cloud"` state.
- **Server-Authoritative Assessment Recovery:** Each question click persists immediately to `assessment_responses`; reconnecting after a mobile drop resumes cleanly from `expires_at`.
- **Lightweight Payloads:** Inline SVG icons/charts, server-rendered list views, zero autoplay video, and paginated opportunity feeds.

---

## 8. End-to-End 7-Phase Development Roadmap & Verification Gates

> **Recommended Build Scope:** Phases 0–6 deliver the complete Candidate platform MVP; Phase 7 adds your private **Owner Admin Portal (`/admin`)** so you can manage programmes, discipline tracks, banks, and audit logs without touching SQL.

| Phase | Focus Area | Key Deliverables | Verification Gate |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Cloud Foundation & Scaffold | Provision Supabase `ready-or-not` + Vercel `ready-or-not`; scaffold Next.js (App Router, TypeScript, Tailwind); `@supabase/ssr` auth; typed `vercel.ts`; baseline CI (`tsc --noEmit`, `lint`, `build`) | Live health route on Vercel Preview connects to Supabase Auth/DB; `get_advisors` clean |
| **Phase 1** | Opportunity Intelligence & Discipline Onboarding | Postgres migrations + RLS for Groups 1–2; seed all **7 Discipline Tracks** (Business Admin, IT, Software Engineering, Marketing, Economics, Banking/Finance, Mining/Geology/AI) + Access Bank ELTP, IDC 2027, KoBold 2027 + 3–5 Zambian programmes; onboarding discipline selector; filtered catalogue & eligibility matcher | Discipline selector persists; filters match tracks; every programme cites official source + disclaimer |
| **Phase 2** | Candidate Vault & Application Studio | Private `candidate-documents` Storage bucket + folder RLS; Document Vault upload/preview; Draft Editor + word count + versions; discipline CV/statement guidance; **AI Policy Enforcement Engine** (`allowed` / `feedback_only` / `strictly_prohibited`) + Originality Attestation | Upload & upsert succeed; KoBold workspace hard-blocks AI assist API with HTTP `403` and logs `audit_events` |
| **Phase 3** | Aptitude Academy & Psychometric Lab (Standalone + Embedded) | `/train/aptitude` & `/train/psychometric`; seeded Numerical, Verbal, Logical, Abstract & discipline-contextualised SJT banks; server-authoritative timer; hidden answer keys; speed-vs-accuracy diagnostics; IDC 27% benchmark | Client payload never exposes `scoring_key_json` before submit; refresh preserves timer |
| **Phase 4** | Technical Assessment Centre & Journey Orchestrator | Dedicated `/train/technical` hub covering all **7 discipline tracks** (MCQ + data-case + short response); `simulation_runs` + `simulation_stage_runs` powering both **Company Simulations** and **Discipline-Tailored Journeys** | Candidate can run standalone technical tracks, a tailored discipline journey, AND all 3 flagship company simulations |
| **Phase 5** | AI Virtual Interview Centre & Statement Defence | `/train/interviews` supporting standalone Screening, Technical, Panel, Final & Statement Defence; streaming `/api/interviews/chat` (`google/gemini-2.5-flash` + fallback) with **discipline context injection**; **KoBold Claim Extraction & Adversarial Defence**; `/api/interviews/evaluate` (`google/gemini-2.5-pro` + `Output.object` + fallback) | Both live Gateway & offline fallback pass E2E; SWE vs. Marketing prompts clearly diverge; rubric scores cite quotes |
| **Phase 6** | Career Readiness Engine & MVP Launch | Global, Discipline-Track & Programme-specific CRI (0–100); coverage % indicator; readiness bands; competency radar; 7/30-day remediation plans linking straight into `/train/*`; printable Readiness Dossier; Vercel production launch | Full E2E candidate journey verified on production URL; zero critical `get_advisors` alerts |
| **Phase 7** | Owner Admin Portal & Content Operations (`/admin`) | Role-gated `/admin` portal (strictly `role = 'admin'`) to CRUD organisations, programmes, deadlines, AI policies, discipline tracks, simulation templates, and assessment item banks; view audit events & AI/fallback health metrics | Non-admin candidates blocked with `403`/redirect and RLS denies writes; owner can publish/edit programmes & items live |

### 8.1 Future Post-MVP Extensions (v1.5+)

- **Live Voice & Video Interviews:** WebRTC / Gemini Live API or Vercel Functions WebSockets for real-time audio panels with prosody & pacing notes.
- **Python Statistical Scoring Service:** Vercel Python 3.12–3.14 Functions for Item Response Theory (IRT) adaptive aptitude testing.
- **WhatsApp / Email Deadline Reminders:** Powered by Vercel Schedules (`schedules` in `vercel.ts`) for 7d/48h opportunity alerts.
- **Pan-African Expansion Packs:** Seed Kenya, Nigeria, South Africa, Ghana & Botswana flagship graduate programmes with localised national ID/qualification checklists.

---

## 9. Vercel + Supabase Provisioning & Deployment Blueprint

> **No live resources have been created yet.** Upon blueprint approval, Phase 0 executes the exact provisioning steps below.

### 9.1 Supabase Target Configuration

- **Organization:** `Chikoma's projects` (`vercel_icfg_EhFqA4g40c0TQSklI8SKRr7f`, Free Plan — **\$0/month**)
- **New Dedicated Project Name:** `ready-or-not` *(existing `supabase-copper-forest` project `tyyokidxxrpoldhvgrrs` will **not** be touched)*
- **Recommended Region:** `eu-west-1` (Ireland — lowest reliable latency to Lusaka, Zambia among available Supabase regions)
- **Database Engine:** Postgres 17
- **Initial Setup Checklist:**
  1. Poll `get_project` until `status === "ACTIVE_HEALTHY"`.
  2. Apply versioned migrations creating all **24 tables**, indexes, RLS policies, and `candidate-documents` private Storage bucket.
  3. Run `seed.sql` populating the 7 discipline tracks, Zambia flagship programmes, stages, requirements, official sources, and initial assessment banks.
  4. Configure Auth Site URL & Redirect URLs for both `http://localhost:3000` and the production Vercel domain.
  5. Promote the founder's email account to `role = 'admin'` in `profiles` (for the Owner Admin Portal).
  6. Run Supabase `get_advisors` (`security` and `performance`) and verify zero critical findings.

### 9.2 Vercel Target Configuration

- **Team:** `Chikoma's projects` (`team_b51r99JZXRHv7Wri4R0S4hD5`, Hobby Plan)
- **New Project Name:** `ready-or-not`
- **Framework Preset:** `nextjs` (Node.js 26 LTS on Fluid Compute; default 300s timeout)
- **Config File:** Typed `vercel.ts` via `@vercel/config/v1`
- **Environment Variables:**

| Variable | Exposure | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser + Server | Supabase project API URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser + Server | Public publishable key (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server Only (`sensitive`) | Admin-only server operations (audit writes, verified grading jobs) |
| `VERCEL_OIDC_TOKEN` | Automatic on Vercel | Zero-key auth for Vercel AI Gateway |
| `AI_GATEWAY_API_KEY` | Optional / Local Dev | Local AI Gateway access (graceful deterministic fallback if omitted) |
| `NEXT_PUBLIC_APP_URL` | Browser + Server | Canonical URL for Auth callbacks & links |

- **Release Workflow:** Build & typecheck locally → deploy Preview → run full E2E verification + security advisor check → promote tested build to Production (`vercel promote`).

### 9.3 Local Windows Development Environment Notes

- **Verified Tooling:** Node.js `v26.15.0`, npm `11.21.3`, Git `2.56.1.windows.2`.
- **PowerShell Note:** Script execution policy blocks `.ps1` shims (`npm.ps1`); run npm/npx commands via `npm.cmd` / `npx.cmd`.
- **Global CLIs:** `vercel` and `supabase` CLIs are not installed globally yet; MCP tools (`supabase_mcp` and `vercel-plugin_vercel`) are already authenticated and ready for provisioning and inspection.

---

## 10. Approval Checklist Before Phase 0 Execution

Please confirm (or request edits to) these four items to begin Phase 0:

1. **First-build scope:** Build **Phases 0–6** (full Candidate platform MVP with all 7 systems, standalone training, 7 discipline tracks & 3 Zambia flagship simulations) or **Phases 0–7** (also including your Owner Admin Portal at `/admin` in the first build)?
2. **Discipline tracks:** Are the 7 launch tracks (**Business Administration**, **Information Technology (IT)**, **Software Engineering**, **Marketing**, **Economics**, **Banking & Finance / Accounting**, and **Mining / Geology / Engineering & AI**) complete, or would you like any additional disciplines (e.g., Law, HR, Supply Chain & Logistics, Public Health, Accounting/ACCA)?
3. **Extra Zambian seed programmes:** Beyond Access Bank Zambia ELTP, IDC 2027 Junior Analyst, and KoBold Metals Zambia 2027 Graduate Internship, any specific employers to include in Phase 1 (e.g., Stanbic, FNB Zambia, Zanaco, Airtel/MTN, PwC/Deloitte/EY, ZESCO, Zambian Breweries)?
4. **Cloud provisioning & design approval:** Confirm creating the dedicated Supabase project `ready-or-not` (`eu-west-1`, Free Plan — leaving `supabase-copper-forest` untouched) and Vercel project `ready-or-not` in `Chikoma's projects`, using the Deep Slate `#0F172A`, Warm Ivory `#FAF9F6`, Zambian Copper `#C26D2D`, and Emerald `#15803D` design system.
