# CareerPilot AI — Your Personal AI Career Operating System

**Tagline:** Your Future. Your Skills. Your Roadmap.

CareerPilot AI is a unified, AI-powered Career Operating System built with React, TypeScript, Tailwind CSS, Express, and the `@google/genai` SDK (`gemini-4-hydrogen`). It guides students—from Class 10 and diploma programs through BTech undergraduates and fresh graduates—from career discovery and skill-gap diagnostics to daily execution, project creation, opportunity radar, mock interview readiness, and weekly AI reviews.

---

## 1. Architecture Overview

CareerPilot AI separates presentation, business logic, API services, persistence, and server-side AI orchestration:

```text
/
├── server.ts                    # Express server + Vite dev middleware + rate-limited /api/ai/* proxy routes
├── metadata.json                # Application metadata & server-side Gemini capability declaration
├── .env.example                 # Environment variable placeholders (no secrets)
├── src/
│   ├── App.tsx                  # Workspace shell, lazy-loaded routes, accessible landmarks & state orchestration
│   ├── index.css                # Tailwind v4 styles, typography tokens, WCAG focus rings, reduced-motion rules
│   ├── components/
│   │   ├── OnboardingWizard.tsx # 5-step onboarding + 10-question AI career assessment
│   │   ├── DashboardView.tsx    # Personalized KPIs, Daily AI Career Plan, charts & Quick Agent
│   │   ├── AgentView.tsx        # Context-aware AI Career Agent connected to live OS telemetry
│   │   ├── RoadmapView.tsx      # Dynamic multi-phase roadmap with milestone-to-skill sync
│   │   ├── SkillsView.tsx       # Visual skill-gap analyzer & Gemini prioritization coach
│   │   ├── ProjectsView.tsx     # AI project blueprints, GitHub tracking & "Improve My Project"
│   │   ├── OpportunitiesView.tsx# Opportunity Radar (DEMO DATA tagged + manual verified entries)
│   │   ├── IdentityView.tsx     # Resume, LinkedIn, GitHub, Portfolio & Gemini Mock Interview Lab
│   │   ├── TrackerView.tsx      # 7-stage internship & job application pipeline + deadline reminders
│   │   ├── ReviewView.tsx       # Progress-grounded AI Weekly Career Review
│   │   ├── ScorecardView.tsx    # Official CareerOS 8-block / 10-dimension alignment scorecard
│   │   ├── ProfileView.tsx      # Profile editor, privacy disclosure, session switch & data deletion
│   │   ├── Charts.tsx           # Accessible SVG ReadinessRing, WeeklyLearningChart & SkillRadarChart
│   │   └── ErrorBoundary.tsx    # React error boundary for graceful recovery
│   ├── data/demoData.ts         # Clearly labeled Alex (1st Year BTech CSE) demonstration state
│   ├── hooks/useDebounce.ts     # Debounced search input hook
│   ├── services/
│   │   ├── aiClient.ts          # Typed frontend fetch client communicating with /api/ai/*
│   │   └── storageService.ts    # Sanitized workspace-scoped localStorage adapter (Firebase-ready)
│   ├── types/career.ts          # Strict TypeScript domain contracts
│   ├── utils/
│   │   ├── careerActions.ts     # Pure interconnected state transitions across modules
│   │   ├── careerMetrics.ts     # Readiness score, skill-gap matrix & minimized AI context builder
│   │   └── security.ts          # Input validation, http/https URL sanitization, prototype-pollution guards
│   └── tests/                   # Vitest unit, integration & security test suites
```

---

## 2. Installation & Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (via AI Studio Secrets or local .env)
cp .env.example .env
# Set GEMINI_API_KEY in .env or in AI Studio Settings > Secrets

# 3. Run development server (Express + Vite on port 3000)
npm run dev
```

---

## 3. Environment Variables

Defined in `.env.example` (never commit `.env` or real keys):

| Variable | Required | Where Used | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Server (`server.ts`) | Authenticates server-side `@google/genai` calls. Never exposed to the browser. |
| `APP_URL` | Optional | Runtime | Public service URL for deployed environments. |
| `PORT` | Optional | Server (`server.ts`) | Server bind port (defaults to `3000`). |

---

## 4. API Integration (`server.ts`)

All Gemini calls execute exclusively on the Express backend using `@google/genai` (`gemini-4-hydrogen`) with structured JSON schemas (`Type`) and automatic retry with exponential backoff:

- `GET /api/health` — Returns server readiness and whether `GEMINI_API_KEY` is configured (without exposing key values).
- `POST /api/ai/career-assessment` — Evaluates 14-field profile + 10 assessment answers and returns 3 explained career paths.
- `POST /api/ai/roadmap` — Generates an 8-phase personalized roadmap calibrated to experience, academic year, and daily hours.
- `POST /api/ai/agent` — Context-aware Career Agent grounded in minimized live student OS progress.
- `POST /api/ai/daily-plan` — Generates 4 daily tasks (`learning`, `exercise`, `project`, `career`) matching available study minutes.
- `POST /api/ai/skill-gap-advice` — Prioritizes skill gaps and generates practice exercises.
- `POST /api/ai/projects/recommend` & `POST /api/ai/projects/improve` — Tailored project blueprints & architectural reviews.
- `POST /api/ai/identity/generate` — Resume, LinkedIn, GitHub, and portfolio guidance.
- `POST /api/ai/interview/questions` & `POST /api/ai/interview/evaluate` — Role-specific mock interview Q&A evaluation.
- `POST /api/ai/weekly-review` — Progress-grounded weekly career review.

---

## 5. Testing & Quality Assurance

Run the automated test suites, TypeScript compiler check, and production bundle build:

```bash
# Run Vitest unit, integration, and security tests
npm test

# Run TypeScript static type checks
npm run lint

# Build production bundle
npm run build
```

See `walkthrough.md` for the complete Security Summary, PoC Verification traces, and QA Test Report.

---

## 6. Deployment Instructions

```bash
npm run build
NODE_ENV=production npm start
```

Deploy behind HTTPS (e.g., Cloud Run) with `GEMINI_API_KEY` injected via platform secret management.

---

## 7. Security Considerations & Known Limitations

### Implemented Safeguards
- **Server-Side API Key Isolation**: `GEMINI_API_KEY` is accessed exclusively in `server.ts` via `process.env`.
- **Rate Limiting & Payload Bounds**: Sliding-window rate limiting (25 AI requests/minute per client session/IP), `512kb` JSON body cap, origin header verification, and strict field length sanitization protect `/api/ai/*` endpoints.
- **XSS & Unsafe URL Prevention**: All user-entered external links (GitHub repositories, opportunity URLs, application URLs) are validated with `sanitizeSafeUrl` to accept only `http:` and `https:` protocols, rejecting `javascript:`, `data:`, and malformed URLs on both input and render.
- **Data Minimization & Privacy Controls**: AI prompts omit optional institution names and age ranges; users can switch sessions or permanently delete all personal data from browser storage in **Profile & Privacy**.
- **Sanitized Server Errors**: Backend error handlers translate failures into safe user-facing messages without leaking stack traces or internal environment paths.

### Known Limitations
- **Local Browser Persistence**: Without Firebase Auth / Firestore provisioned in this workspace, student state is isolated per browser session in `localStorage` rather than synced across multiple devices with server-side JWT verification.
- **Sample Opportunity Data**: Because live external hackathon/job scraping APIs are not connected, pre-populated entries in Opportunity Radar are explicitly labeled `DEMO DATA`; students should add verified links manually.
- **No Guaranteed Outcomes**: Career recommendations, readiness scores, and mock interview evaluations are educational decision-support tools and do not verify or guarantee actual internship or hiring outcomes.
- **Browser E2E Tooling**: Headless Playwright browser binaries are not installed in this runtime; end-to-end flows are verified via automated Vitest integration suites, Vite builds, TypeScript checks, and live HTTP API checks.
