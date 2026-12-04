# Test Plan — Wellvium Content Planner

**Version:** 1.0  
**Date:** 2026-12-04  
**Phase:** 2. System Design (Planned prior to Implementation)  

---

## 1. Testing Objectives

1. Verify that all **25 Functional Requirements (`FR-01`–`FR-25`)** and **7 Non-Functional Requirements (`NFR-01`–`NFR-07`)** operate correctly without regressions.
2. Validate strict enforcement of the **State Pattern** lifecycle (`IDEA` → `SCRIPTED` → `READY_FOR_PUBLISHING` → `PUBLISHED`) and **Observer Pattern** notification dispatch/deduplication.
3. Verify relational integrity in SQLite via Prisma (foreign keys, unique `(contentIdeaId, platform)` constraints, cascade deletions).
4. Demonstrate both **Black-Box Testing** (functional inputs/outputs) and **White-Box Testing** (internal branches, error-handling paths, formulas, and state transitions).
5. Verify complete user workflows end-to-end in a real browser using Playwright.

---

## 2. Testing Scope

### In Scope
- **Module 1:** Content Idea CRUD, confirmation deletion, title search, category/status filtering, input validation.
- **Module 2:** Script creation/editing, 1-to-1 idea linkage, live/server word count, configurable WPM duration estimation.
- **Module 3:** Multi-platform scheduling (1 DB record per platform), upcoming vs. published views, date validation, marking published with URL.
- **Module 4:** Manual performance metrics entry, engagement rate formula `((Likes + Comments + Shares) / Views) * 100`, division-by-zero safety, platform comparisons, top videos, platform & date-range filtering.
- **Design Patterns & Dashboard:** State transitions (valid + invalid), Observer dispatch + duplicate deadline prevention, dashboard summary metrics.
- **Database:** Prisma CRUD, FK relations, invalid reference rejection.

### Out of Scope
- Multi-user authentication, load/stress testing for thousands of concurrent users, external social API mocking/integration (none exist by design).

---

## 3. Testing Strategy

| Technique | Focus | Tooling |
| :--- | :--- | :--- |
| **Unit Testing** | Pure domain calculations (word count, WPM duration, engagement rate, zero-views), State Pattern classes, Observer Subject/Subscriber logic, input validators. | **Vitest** |
| **Integration Testing** | Service + Prisma Model + Controller interactions against an isolated SQLite test database (`test.db`). | **Vitest** |
| **Component Testing** | React component rendering, form validation feedback, confirmation dialogs, live word-count/WPM calculations. | **Vitest + React Testing Library** |
| **End-to-End (System) Testing** | Complete browser workflows across `/dashboard`, `/ideas`, `/scripts`, `/publishing`, and `/analytics`. | **Playwright** |
| **Black-Box Testing** | Equivalence partitioning & boundary value analysis across UI/API inputs without inspecting code paths. | **Vitest + Playwright** |
| **White-Box Testing** | Branch coverage of State classes, engagement rate zero-guard, validation error branches, and Observer deduplication paths. | **Vitest (`@vitest/coverage-v8`)** |

---

## 4. Testing Environment

- **OS:** Windows (Local Developer Workstation)
- **Runtime:** Node.js v22.12.0, TypeScript
- **Database:** Isolated SQLite database (`prisma/test.db` for automated tests; `prisma/dev.db` for local development)
- **Runners:**
  - `npx.cmd vitest run` (Unit, Integration, Component)
  - `npx.cmd vitest run --coverage` (Coverage reporting)
  - `npx.cmd playwright test` (E2E Browser suite)

---

## 5. Testing Levels & Entry/Exit Criteria

| Level | Entry Criteria | Exit Criteria |
| :--- | :--- | :--- |
| **Unit** | Domain services & pattern classes implemented | 100% of unit cases pass; critical branches covered |
| **Integration** | Prisma migrations applied; controllers wired to services | 100% of API/DB integration cases pass against clean test DB |
| **Component** | Key React interactive components implemented | All RTL rendering and form interaction tests pass |
| **System / E2E** | All 4 modules + Dashboard integrated; local server builds cleanly | All Playwright workflows pass with zero console/page errors |

---

## 6. Test Responsibilities

- **Developer / QA Engineer:** Authors test cases before/alongside implementation, executes Vitest/RTL/Playwright suites, records genuine execution outputs in `docs/test-cases.md`, logs and resolves defects (`DEF-XX`), runs regression tests, and archives genuine reports in `evidence/04-testing/`.
