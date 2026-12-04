# Self-Directed Learning Log & Reflection Essay

**Course:** CSE 3206 – Software Engineering Sessional (22 Series)  
**Project:** Wellvium Content Planner  
**Self-Directed Tools Learned Beyond Sessional (`Git, GitHub, gtest`):**
1. **Playwright** (Automated Cross-Browser End-to-End Testing — compared against **Selenium WebDriver**)
2. **GitHub Actions CI** (Automated CI/CD Pipeline — compared against **Jenkins**)

---

## 1. New Tool Comparison & Justification

| Aspect | Chosen Tool: **Playwright** | Rejected Alternative: **Selenium WebDriver** |
| :--- | :--- | :--- |
| **Waiting & Flakiness** | Built-in auto-waiting for element visibility, enabled state, and navigation. | Often requires manual `WebDriverWait` / sleep tuning for React/Next.js hydration. |
| **Browser & Server Lifecycle** | Native `webServer` hook launches and tears down Next.js automatically; captures trace & screenshot on failure. | Separate driver binary/server orchestration and custom screenshot hooks needed. |
| **Real Project Usage** | Verified the full 5-module user journey (`tests/e2e/wellvium-workflow.spec.ts`) against isolated `prisma/e2e.db`, catching `DEF-01` (`ScheduleModal` async state race). | — |

| Aspect | Chosen CI Tool: **GitHub Actions** | Rejected Alternative: **Jenkins** |
| :--- | :--- | :--- |
| **Hosting & Setup** | Serverless YAML workflow (`.github/workflows/ci.yml`) triggered directly on `push` and `pull_request`. | Requires maintaining a dedicated Jenkins server/agent and plugin updates. |
| **Real Project Usage** | Executes `prisma generate`, `tsc --noEmit`, `eslint`, `vitest --coverage`, `next build`, and `playwright test` on Ubuntu CI runners. | — |

---

## 2. Learning Log

| Date | Activity / Topic | Challenge Encountered | Resource Used & Evaluation | Outcome |
| :--- | :--- | :--- | :--- | :--- |
| **2026-12-04** | **Prisma + Vitest Mocking (`vi.mock`)** | Unlike `gtest`/`gmock` in C++, TypeScript ES imports hoist above test setup code. Setting `DATABASE_URL` naively caused `ReferenceError` on hoisted imports. | Vitest official docs on `vi.hoisted()` and `vi.mock()`. Very clear once hoisting semantics were understood. | Built isolated DB integration tests and pure mocked unit tests (`services-mocked.test.ts`, `goal-service-tdd.test.ts`). |
| **2026-12-04** | **Playwright E2E & Hydration Timing** | Playwright exposed a real UI race (`DEF-01`): `ScheduleModal` reset checkboxes in `useEffect` after opening, dropping a second platform click. | Playwright trace/error-context snapshots + React state docs. Error context made diagnosing the exact DOM state effortless. | Refactored modal to mount conditionally with synchronous state; `TC-14` & `TC-30` passed reliably. |
| **2026-12-04** | **GitHub Actions Cross-Platform CI** | Windows commands (`npm.cmd`, `npx.cmd`) break on `ubuntu-latest` CI runners; `next/font/google` also failed offline builds (`DEF-02`). | GitHub Actions Node/Playwright official workflow docs. Concise and directly applicable. | Parameterized `npm`/`npx` by `process.platform` and removed external Google Font fetch. |
| **2026-12-04** | **Git Branching & Merge Conflict** | `feature/publishing-goals` and `feature/github-actions-ci` edited overlapping lines in `README.md`. | Pro Git branching chapter + local `git merge --no-ff` practice. | Resolved conflict preserving both Testing/Mocking and CI documentation cleanly. |

---

## 3. Reflection Essay (521 Words)

Building Wellvium Content Planner pushed me beyond writing code that merely works locally into applying disciplined software engineering practices from requirements through continuous integration. In our CSE 3206 sessional, we practiced Git, GitHub, and Google Test (`gtest`), so adopting a full-stack TypeScript ecosystem alongside Playwright end-to-end testing and GitHub Actions CI required deliberate self-directed learning.

My central technical decision was pairing strict Model-View-Controller separation in Next.js with three complementary GoF design patterns—State, Observer, and Factory Method—and choosing Playwright over Selenium for browser testing, alongside GitHub Actions over Jenkins for CI. Because Next.js App Router blurs client and server boundaries, putting Prisma queries inside React components or business rules inside route handlers would have made unit testing slow and fragile. Isolating persistence inside `src/models/` and domain workflows inside `src/services/` allowed me to apply Test-Driven Development with Vitest and `vi.mock`, mocking database repositories in `services-mocked.test.ts` and `goal-service-tdd.test.ts` much like `gmock` isolates C++ dependencies. Choosing Playwright over Selenium proved especially valuable for a modern React application: Playwright's automatic actionability checks, isolated Chromium contexts, and built-in failure context snapshots eliminated brittle `sleep` calls while catching real concurrency defects. Similarly, choosing GitHub Actions over Jenkins avoided infrastructure overhead and ensured every pull request runs type-checking, linting, unit/integration coverage, production builds, and Playwright E2E checks automatically.

Several concrete challenges tested my understanding during development. First, because Vitest hoists `import` and `vi.mock` calls before top-level statements, my initial attempt to isolate SQLite `test.db` failed with a module initialization error until I learned how `vi.hoisted()` controls execution order. Second, Playwright uncovered defect `DEF-01` inside `ScheduleModal`: a `useEffect` hook asynchronously reset selected platforms after modal render, silently discarding a rapid second checkbox click. Refactoring the modal to mount conditionally with synchronous initial state taught me why automated browser tests catch subtle timing bugs that manual clicking often misses. Third, verifying the production build offline exposed `DEF-02`, where `next/font/google` attempted an external network fetch during compilation; switching to system sans-serif typography restored true offline portability. Finally, configuring `.github/workflows/ci.yml` highlighted cross-platform fragility when Windows-specific `npm.cmd` calls had to be generalized for `ubuntu-latest` runners, and merging two parallel feature branches produced an authentic conflict in `README.md` that required careful manual reconciliation.

Evaluating my learning resources honestly, official documentation from Playwright, Vitest, Prisma, and GitHub Actions provided the most accurate mental models, especially for subtle mechanics like Vitest hoisting and Playwright strict-mode locators. Short blog tutorials were helpful for initial Next.js scaffolding, though some contained outdated App Router patterns that conflicted with Next.js 15's asynchronous `params` contract. I also used an AI coding assistant (Antigravity) to accelerate boilerplate creation, review edge cases, and organize SDLC documentation; critically, running real builds and tests caught assumptions that needed correction, reinforcing that AI output must always be verified through deterministic tests and code review.

Looking ahead, my realistic next skill to learn is **API contract documentation and schema validation using OpenAPI/Swagger with Zod**. While this project validates requests cleanly via custom TypeScript validators and tests them end-to-end, generating a formal OpenAPI 3.0 specification directly from runtime schemas would make API contracts self-documenting, catch frontend/backend payload drift earlier, and integrate naturally into the CI pipeline I built here.

---

## 4. AI Tool Usage Declaration

In accordance with the CSE 3206 course policy, **Antigravity (Gemini)** was used as an AI development assistant during this project for:
- Drafting and structuring SRS, UML Mermaid diagrams, and SQA documentation templates.
- Scaffolding repetitive MVC CRUD boilerplate, Tailwind/DaisyUI forms, and Vitest/Playwright test skeletons.
- Assisting with debugging (`vi.hoisted` order, `DEF-01` modal state race, `DEF-02` offline font build, and cross-platform CI scripts).

All architectural decisions, database schemas, design pattern implementations, test cases, and Git merges were reviewed, executed, and verified directly in the local codebase and test runners so every component can be explained in the live viva.
