# Development Log — Wellvium Content Planner

Chronological record of milestones across all Waterfall SDLC phases.

---

### Milestone 1 — Workspace Inspection, Git & Evidence Initialization
- **Date:** 2026-12-04
- **Waterfall Phase:** Pre-Phase / Project Initialization
- **Work Completed:**
  - Verified clean dedicated workspace (`E:\3.2\My\Software Engineering\My Project`) with no conflicting projects.
  - Verified local toolchain (`Git 2.47.1`, `Node v22.12.0`, `npm 10.9.0`).
  - Initialized Git repository on `main` branch and added `.gitignore`, `README.md`, and structured `evidence/` directory tree.
- **Files Created/Affected:** `.gitignore`, `README.md`, `evidence/README.md`, `evidence/**/.gitkeep`, `docs/development-log.md`
- **Tests Performed:** None (pre-implementation initialization).
- **Git Commit Reference:** `14cfea0` — `Initialize Wellvium Content Planner`
- **Evidence Filenames:** `evidence/03-implementation/git-github/09-git-initial-commit.png` (recommended user screenshot).
- **Pending Issues:** None.

---

### Milestone 2 — Phase 1: Requirement Analysis
- **Date:** 2026-12-04
- **Waterfall Phase:** 1. Requirement Analysis
- **Work Completed:**
  - Authored Project Proposal covering Wellvium brand pillars, problem statement, objectives, strict 4-module scope, exclusions, feasibility, and stakeholders.
  - Authored SRS with unique requirement IDs (`FR-01`–`FR-25`, `NFR-01`–`NFR-07`), acceptance criteria (`AC-01`–`AC-07`), interface specifications, and strict scope constraints.
  - Documented and justified the Waterfall Process Model, phase gates, and defect-feedback handling.
  - Authored Use Case specification (`UC-01`–`UC-10`) with Mermaid Use Case diagram.
- **Files Created/Affected:** `docs/project-proposal.md`, `docs/srs.md`, `docs/process-model.md`, `docs/use-case.md`, `docs/development-log.md`
- **Tests Performed:** Requirement completeness review against Master Prompt scope (no code written yet per Waterfall Phase 1 gate).
- **Git Commit Reference:** `7e04321` — `Add project proposal, SRS, process model, and use cases`
- **Evidence Filenames:** `evidence/01-requirement-analysis/01-project-proposal.png`, `02-srs-functional-requirements.png`, `03-use-case-diagram.png` (recommended user screenshots).
- **Pending Issues:** None. Ready for Phase 2 (System Design) upon review.

---

### Milestone 3 — Phase 2: System Design, Test Planning & Design Review
- **Date:** 2026-12-04
- **Waterfall Phase:** 2. System Design (Steps 3 & 4)
- **Work Completed:**
  - Defined explicit MVC layer architecture for Next.js App Router, component responsibilities, and folder layout.
  - Designed normalized 5-entity SQLite/Prisma schema with ER, Class, Sequence, and Activity diagrams plus initial UI wireframes.
  - Designed State Pattern (`ContentState`, 4 concrete states, `ContentStateContext`) and Observer Pattern (`ContentEventSubject`, `InAppNotificationObserver` with `dedupeKey`).
  - Authored Test Plan, pre-execution Black-Box & White-Box Test Cases (`TC-01`–`TC-24`), and SQA Plan with Requirements Traceability Matrix.
  - Completed Design Review and resolved the multi-platform publish vs. State lifecycle edge case cleanly before coding.
- **Files Created/Affected:** `docs/system-design.md`, `docs/design-patterns.md`, `docs/test-plan.md`, `docs/test-cases.md`, `docs/sqa-plan.md`, `docs/development-log.md`
- **Tests Performed:** Design Review & traceability cross-check (all `test-cases.md` statuses kept `Pending` prior to execution).
- **Git Commit Reference:** `01e7ca3` — `Add system design, patterns, test plan, and SQA documentation`
- **Evidence Filenames:** `evidence/02-system-design/04-mvc-architecture.png`, `05-er-diagram.png`, `13-black-box-test-cases.png`, `14-white-box-test-cases.png`, `15-requirements-traceability.png` (recommended user screenshots).
- **Pending Issues:** None. Ready for Phase 3 (Step 5: Project Setup).

---

### Milestone 4 — Phase 3: Project Setup & Database Implementation
- **Date:** 2026-12-04
- **Waterfall Phase:** 3. Implementation (Steps 5 & 6)
- **Work Completed:**
  - Installed and configured Next.js 15, React 18, TypeScript (`strict: true`), Tailwind CSS, DaisyUI, Recharts, Prisma + SQLite, Vitest, React Testing Library, and Playwright.
  - Created normalized Prisma schema (`ContentIdea`, `Script`, `Publication`, `PerformanceMetric`, `Notification`), ran initial migration `20261204044854_init`, and verified sample data seeding via `prisma/seed.ts`.
- **Files Created/Affected:** `package.json`, `tsconfig.json`, `tailwind.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `prisma/schema.prisma`, `prisma/migrations/**`, `prisma/seed.ts`, `src/lib/*`, `src/types/domain.ts`
- **Tests Performed:** Verified initial migration creation and `npm.cmd run db:seed`.
- **Git Commit References:** `ba02690` (`Configure Next.js, TypeScript, Tailwind, DaisyUI, Prisma, and testing tools`), `cb74694` (`Implement database schema, migrations, and sample seed`)
- **Evidence Filenames:** `evidence/03-implementation/project-setup/project-setup-summary.md`, `evidence/03-implementation/database/schema-and-migration-summary.md`
- **Pending Issues:** None.

---

### Milestone 5 — Phase 3: Design Patterns & Four MVC Modules
- **Date:** 2026-12-04
- **Waterfall Phase:** 3. Implementation (Steps 7 & 8)
- **Work Completed:**
  - Implemented State Pattern (`src/patterns/state/*`) and Observer Pattern (`src/patterns/observer/*`) integrated into services and workflows.
  - Implemented strict MVC Models, Services, Controllers, API Route Handlers, and Views across all four modules (Content Ideas, Scripts, Publishing Tracker, Performance Analytics) plus Dashboard and Notifications.
- **Files Created/Affected:** `src/patterns/**`, `src/models/**`, `src/services/**`, `src/controllers/**`, `src/components/**`, `src/app/**`
- **Tests Performed:** `tsc --noEmit` (0 errors) and `npm.cmd run lint` (0 warnings/errors).
- **Git Commit References:** `0f98bb9` (`Implement State and Observer patterns`), `3163c75` (`Implement MVC layers and all four functional modules`)
- **Evidence Filenames:** `evidence/03-implementation/design-patterns/patterns-verification.md`, `evidence/03-implementation/modules/modules-summary.md`
- **Pending Issues:** None.

---

### Milestone 6 — Phase 4–6: Testing, Defect Resolution, SQA & Final Documentation
- **Date:** 2026-12-04
- **Waterfall Phase:** 4. Testing, 5. Deployment, 6. Maintenance (Steps 9–12)
- **Work Completed:**
  - Authored and executed Vitest Unit, Integration, and React Testing Library Component tests plus Playwright Chromium E2E workflow tests (`TC-01`–`TC-24`).
  - Discovered and resolved `DEF-01` (`ScheduleModal` `useEffect` async platform reset race) and `DEF-02` (`next/font/google` offline build failure in `src/app/layout.tsx`).
  - Updated `docs/test-cases.md` with genuine executed results, `docs/sqa-plan.md` with defect log, measured quality metrics, and verified RTM, `docs/user-manual.md`, and `README.md` (with key Mermaid diagrams).
- **Files Created/Affected:** `tests/**`, `docs/test-cases.md`, `docs/sqa-plan.md`, `docs/user-manual.md`, `docs/development-log.md`, `README.md`, `evidence/04-testing/**`, `evidence/05-quality-assurance/**`
- **Tests Performed:** Vitest + coverage (`5/5` files, `16/16` tests), Playwright E2E (`1/1` workflow), `tsc --noEmit`, `eslint`, and `next build`.
- **Git Commit Reference:** `e38798a` — `Complete SQA documentation, evidence reports, and README diagrams`
- **Evidence Filenames:** `evidence/04-testing/unit-testing/vitest-coverage-report.txt`, `evidence/04-testing/playwright/playwright-e2e-report.txt`, `evidence/05-quality-assurance/coverage-summary.md`, `evidence/05-quality-assurance/code-review-checklist.md`
- **Pending Issues:** None.

---

### Milestone 7 — CSE 3206 Rubric Alignment (Module 5, Factory Method, Mocks, Git Merge Conflict, CI & Reflection Essay)
- **Date:** 2026-12-04
- **Waterfall Phase:** 3–6 (Scope Expansion & Verification)
- **Work Completed:**
  - Updated SRS (`FR-26`–`FR-29`, `AC-08`), Use Cases (`UC-11`), System Design (`PublishingGoal` entity), Design Patterns (added Creational **Factory Method** + **Alternative Rejected** for all 3 patterns), Test Cases (`TC-25`–`TC-30`), and RTM.
  - Implemented **Factory Method** (`src/patterns/factory/`) + **mocked service unit tests** (`tests/unit/services-mocked.test.ts`, `tests/unit/notification-factory.test.ts`) using **TDD** on branch `feature/factory-pattern-and-mocks`.
  - Implemented **Module 5: Publishing Goals & Pillar Balance Tracker** (`/goals`, `/api/goals/*`, Prisma `PublishingGoal` migration `20261204123637_add_publishing_goals`) using **TDD** (`tests/unit/goal-service-tdd.test.ts`) on branch `feature/publishing-goals`.
  - Added **GitHub Actions CI** (`.github/workflows/ci.yml`) and cross-platform test runners on branch `feature/github-actions-ci`, demonstrated and resolved a real merge conflict in `README.md` (`56aa8bb`).
  - Authored Self-Directed Learning Log, New Tool Comparison (**Playwright** vs. Selenium, **GitHub Actions** vs. Jenkins), 521-word Reflection Essay, and AI Usage Declaration (`docs/reflection-essay.md`).
- **Files Created/Affected:** `src/patterns/factory/**`, `src/models/goalModel.ts`, `src/services/goalService.ts`, `src/controllers/goalController.ts`, `src/app/goals/page.tsx`, `src/app/api/goals/**`, `src/components/goals/GoalFormModal.tsx`, `.github/workflows/ci.yml`, `tests/unit/notification-factory.test.ts`, `tests/unit/services-mocked.test.ts`, `tests/unit/goal-service-tdd.test.ts`, `docs/reflection-essay.md`, `docs/git-workflow-and-conflict.md`
- **Tests Performed:** Vitest + coverage (`8/8` files, `24/24` tests, `86.45%` statements), Playwright E2E, `tsc --noEmit`, `eslint`, and `next build`.
- **Git Commit References:** `34558e3`, `3984754` (`5ead663`), `720df25` (`1858895`), `ab38a0c` (`56aa8bb`), plus final documentation/evidence commit.
- **Evidence Filenames:** `evidence/03-implementation/git-github/merge-conflict-resolution.txt`, `evidence/04-testing/unit-testing/vitest-coverage-report.txt`, `evidence/04-testing/playwright/playwright-e2e-report.txt`
- **Pending Issues:** Push to GitHub remote to run `.github/workflows/ci.yml`, open PRs (1 rejected/revised, 1 accepted), and capture final screenshots.

---

### Milestone 8 — Editorial Studio UI Redesign & Consolidated Project Report
- **Date:** 2026-12-04
- **Waterfall Phase:** 6. Maintenance & Final Documentation
- **Work Completed:**
  - Redesigned the entire UI with a bespoke **Wellvium Editorial Studio** design system (`#F6F4EE` warm alabaster canvas, `#0E1F1B` deep forest sidebar, serif/sans/mono typography pairing, custom `.studio-card` surfaces, frosted modals, pillar quick-filter chips, 4-step lifecycle cards, teleprompter pacing meter, custom Recharts palette, and SVG radial goal rings) without altering MVC boundaries or test selectors.
  - Authored the consolidated submission-ready Project Report (`docs/project-report.md`).
- **Files Created/Affected:** `tailwind.config.ts`, `src/app/globals.css`, `src/components/**`, `src/app/**/page.tsx`, `docs/project-report.md`, `docs/development-log.md`, `README.md`
- **Tests Performed:** `tsc --noEmit` (0 errors), `next lint` (0 warnings/errors), Vitest + coverage (`8/8` files, `24/24` tests), `next build`, and Playwright E2E.
- **Git Commit Reference:** Pending Milestone 8 commit.
- **Evidence Filenames:** `docs/project-report.md` + `evidence/06-final-application/` screenshots.
- **Pending Issues:** Push to GitHub remote for PR & CI screenshots.

- Verified GitHub remote push, Pull Request workflow, and Wellvium CI green check.
