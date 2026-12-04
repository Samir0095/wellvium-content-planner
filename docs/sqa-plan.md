# Software Quality Assurance (SQA) Plan — Wellvium Content Planner

**Version:** 1.0  
**Date:** 2026-12-04  

---

## 1. Quality Objectives

1. **Functional Correctness:** 100% pass rate on all planned unit, integration, component, and Playwright E2E tests before project sign-off.
2. **Architectural Compliance:** Zero MVC layer violations (no Prisma calls in React Views; no raw business logic in Route Handlers).
3. **Pattern Integrity:** Genuine implementation of State and Observer patterns with full branch test coverage on state transitions and notification deduplication.
4. **Zero Critical Defects:** All severity `Critical` and `High` defects resolved and regression-tested prior to final completion.
5. **Traceability:** Full 1-to-1 or 1-to-many traceability from every Requirement (`FR-*`, `NFR-*`) → Design Component → Implementation File → Test Case (`TC-*`).

---

## 2. Coding Standards

- **Language & Strictness:** TypeScript with `"strict": true` in `tsconfig.json`; zero untracked `any` types in services, models, controllers, or pattern modules.
- **Linting:** ESLint (`next/core-web-vitals` + TypeScript rules) passing with zero errors.
- **Naming Conventions:**
  - Classes, Interfaces, React Components, Types: `PascalCase` (`ContentStateContext`, `IdeaTable.tsx`)
  - Functions, Hooks, Services, Variables: `camelCase` (`calculateEngagementRate`, `useIdeas`)
  - Enums / Constants: `UPPER_SNAKE_CASE` (`READY_FOR_PUBLISHING`, `WELLVIUM_CATEGORIES`)
- **Modularity:** Small, single-purpose service functions; shared validation helpers rather than duplicated checks; explicit error types (`InvalidStateTransitionError`, `ValidationError`, `NotFoundError`).

---

## 3. Code Review Checklist (Applied at Each Module Milestone)

- [ ] Does the change stay strictly within the 4-module scope (no unapproved features)?
- [ ] Are MVC boundaries respected (View → Controller → Service/Pattern → Model)?
- [ ] Are all inputs validated on the server before calling Prisma?
- [ ] Are State transitions routed strictly through `ContentStateContext`?
- [ ] Are notifications emitted through `ContentEventSubject` rather than hardcoded inside unrelated logic?
- [ ] Are edge cases handled (empty strings, negative metrics, zero views, invalid URLs, missing IDs)?
- [ ] Do all new/updated unit, integration, and lint checks pass?

---

## 4. Defect Management & Regression Testing Policy

- **Discovery & Logging:** Every defect discovered during implementation, testing, or manual walkthrough is logged in the Defect Log below with a unique ID (`DEF-01`, `DEF-02`, ...), severity (`Critical`, `High`, `Medium`, `Low`), discovery date, root cause, and fix summary.
- **Regression Policy:** Whenever a defect is fixed, a targeted automated test (or updated test case) is executed **plus** the full Vitest suite to ensure no regressions were introduced.
- **Honesty Rule:** No fabricated defect entries, fake test outputs, or unverified coverage numbers may be recorded.

### Defect Log

| Defect ID | Description | Severity | Date Discovered | Status | Resolution | Regression Test Ref |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DEF-01** | `ScheduleModal` `useEffect` reset selected platforms asynchronously after modal render, causing rapid multi-platform selection to revert to single default platform. | High | 2026-12-04 | Resolved | Refactored `ScheduleModal` to mount conditionally in `src/app/publishing/page.tsx` with synchronous initial state and explicit `htmlFor`/`id` checkbox bindings. | Playwright E2E `TC-14` (`tests/e2e/wellvium-workflow.spec.ts`) |
| **DEF-02** | `src/app/layout.tsx` used `next/font/google` (`Inter`), causing `next build` to fail in offline environments without Google Fonts access. | Medium | 2026-12-04 | Resolved | Replaced `next/font/google` with system `font-sans` in `src/app/layout.tsx` so local builds run 100% offline. | `npm.cmd run build` + `tests/e2e/wellvium-workflow.spec.ts` |

---

## 5. Quality Metrics (Measured After Execution)

| Metric | Target | Actual (Measured in Phase 4) |
| :--- | :--- | :--- |
| Automated Test Pass Rate (Vitest + Playwright) | 100% | **100%** (24/24 Vitest + 1/1 Playwright E2E) |
| Statement / Branch Coverage on `src/patterns/` & `src/services/` | ≥ 85% | **89.39% Stmts** on `src/services/`, **100% Stmts / 100% Branch** on `src/patterns/factory/`, **100% Stmts / 95.83% Branch** on `src/patterns/state/` (`86.45%` overall across `controllers`, `models`, `patterns`, `services`) |
| TypeScript (`tsc --noEmit`) & ESLint Errors | 0 errors | **0 errors, 0 warnings** |
| Open `Critical` / `High` Defects | 0 open | **0 open** (`DEF-01` & `DEF-02` resolved) |

---

## 6. Requirements Traceability Matrix (RTM)

*(Verified against exact implemented files and executed test cases.)*

| Req ID | Requirement Summary | Design Component | Implemented File(s) | Test Case ID(s) |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Create ContentIdea with defaults | Idea Module (MVC) | `src/models/contentIdeaModel.ts`, `src/services/ideaService.ts`, `src/app/api/ideas/route.ts` | TC-01, TC-02, TC-14 |
| **FR-02** | Restrict 5 Wellvium categories | Domain Constants & Validator | `src/lib/constants.ts`, `src/models/validators.ts` | TC-01, TC-02 |
| **FR-03** | Restrict Priority (`LOW/MEDIUM/HIGH`) | Domain Constants & Validator | `src/lib/constants.ts`, `src/models/validators.ts` | TC-01 |
| **FR-04** | Edit existing ContentIdea | Idea Module (MVC) | `src/services/ideaService.ts`, `src/app/api/ideas/[id]/route.ts`, `src/components/ideas/IdeaFormModal.tsx` | TC-03 |
| **FR-05** | Delete idea with confirmation | Idea Module + UI Confirm Modal | `src/services/ideaService.ts`, `src/components/ideas/DeleteConfirmModal.tsx` | TC-03 |
| **FR-06** | Search by title, filter category & status | Idea Query Service & View | `src/models/contentIdeaModel.ts`, `src/app/ideas/page.tsx` | TC-04 |
| **FR-07** | 4-state content production lifecycle | State Pattern | `src/patterns/state/*` | TC-15, TC-18 |
| **FR-08** | Enforce valid transitions, reject invalid | State Pattern (`ContentStateContext`) | `src/patterns/state/ContentStateContext.ts`, `src/app/api/ideas/[id]/transition/route.ts` | TC-15, TC-16, TC-17, TC-18 |
| **FR-09** | Create 1-to-1 Script for ContentIdea | Script Module (MVC) | `src/models/scriptModel.ts`, `src/services/scriptService.ts`, `src/app/api/scripts/route.ts` | TC-05, TC-14 |
| **FR-10** | Retrieve & edit existing scripts | Script Module (MVC) | `src/services/scriptService.ts`, `src/app/api/scripts/[id]/route.ts`, `src/components/scripts/ScriptWorkspace.tsx` | TC-05 |
| **FR-11** | Calculate & display word count | Script Metrics Helper | `src/services/scriptMetrics.ts`, `src/components/scripts/ScriptWorkspace.tsx` | TC-06 |
| **FR-12** | Estimate duration with configurable WPM | Script Metrics Helper | `src/services/scriptMetrics.ts`, `src/components/scripts/ScriptWorkspace.tsx` | TC-06, TC-20 |
| **FR-13** | Script creation transitions `IDEA → SCRIPTED` | ScriptService + State Pattern | `src/services/scriptService.ts`, `src/services/ideaService.ts` | TC-05 |
| **FR-14** | Schedule across 1+ supported platforms | Publishing Module (MVC) | `src/services/publishingService.ts`, `src/app/api/publications/route.ts`, `src/components/publishing/ScheduleModal.tsx` | TC-07, TC-08, TC-14 |
| **FR-15** | Store 1 DB row per platform publication | `Publication` Schema & Model | `prisma/schema.prisma`, `src/models/publicationModel.ts` | TC-07, TC-23 |
| **FR-16** | View upcoming & published content | Publishing View | `src/app/publishing/page.tsx` | TC-09, TC-14 |
| **FR-17** | Edit schedules & validate dates | Publishing Validation & Controller | `src/models/validators.ts`, `src/app/api/publications/[id]/route.ts`, `src/components/publishing/MarkPublishedModal.tsx` | TC-08 |
| **FR-18** | Mark published with actual date & URL | PublishingService + State Pattern | `src/services/publishingService.ts`, `src/components/publishing/MarkPublishedModal.tsx` | TC-09, TC-10 |
| **FR-19** | Manually record views/likes/comments/shares | Analytics Module (MVC) | `src/models/performanceModel.ts`, `src/services/analyticsService.ts`, `src/app/api/analytics/route.ts`, `src/components/analytics/MetricsModal.tsx` | TC-11, TC-12, TC-14 |
| **FR-20** | Engagement rate formula + zero-view guard | Analytics Helper | `src/services/analyticsMetrics.ts` | TC-11, TC-19 |
| **FR-21** | Platform comparison charts, top videos & manual badge | Analytics View (Recharts) | `src/components/analytics/PlatformCharts.tsx`, `src/app/analytics/page.tsx` | TC-13, TC-14 |
| **FR-22** | Filter analytics by platform & date range | Analytics Service & View | `src/services/analyticsService.ts`, `src/app/analytics/page.tsx` | TC-13 |
| **FR-23** | Executive Dashboard summary & widgets | Dashboard Service & View | `src/services/dashboardService.ts`, `src/app/dashboard/page.tsx` | TC-14 |
| **FR-24** | Observer notifications on status changes | Observer Pattern | `src/patterns/observer/*`, `src/services/ideaService.ts` | TC-21 |
| **FR-25** | Observer deadline reminders without duplicates | Observer Pattern + `dedupeKey` | `src/patterns/observer/InAppNotificationObserver.ts`, `src/services/dashboardService.ts` | TC-22 |
| **FR-26** | Create, edit & delete publishing goals | Goal Module (MVC) | `src/models/goalModel.ts`, `src/services/goalService.ts`, `src/app/api/goals/route.ts`, `src/app/goals/page.tsx` | TC-28, TC-30 |
| **FR-27** | Compute goal progress from published records | Goal Service | `src/services/goalService.ts` | TC-27, TC-28, TC-29 |
| **FR-28** | Display 5-pillar balance breakdown | Goal Service & View | `src/services/goalService.ts`, `src/app/goals/page.tsx` | TC-29, TC-30 |
| **FR-29** | Emit deduplicated `GOAL_ACHIEVED` notifications | Observer + Factory Method | `src/patterns/factory/*`, `src/patterns/observer/InAppNotificationObserver.ts`, `src/services/goalService.ts` | TC-25, TC-26, TC-29 |
| **NFR-01..NFR-07** | Usability, MVC, Reliability, Perf, Integrity, Validation, Portability | Cross-cutting Architecture & Schema | `src/**`, `prisma/schema.prisma`, `docs/**` | TC-02, TC-08, TC-10, TC-12, TC-14, TC-19, TC-23, TC-24, TC-27 |
