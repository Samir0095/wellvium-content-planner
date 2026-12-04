# Software Engineering Sessional Project Report

**University:** Rajshahi University of Engineering & Technology (RUET)  
**Department:** Department of Computer Science & Engineering  
**Course:** CSE 3206 – Software Engineering Sessional (22 Series)  
**Project Title:** Wellvium Content Planner — Personal Content Planning and Performance Tracking System  
**Date:** 2026-12-04  

---

## Executive Summary

**Wellvium Content Planner** is a full-stack, single-user local web application built to organize the short-form video production lifecycle for **Wellvium**, an English-language health and wellness brand targeting audiences in the USA, UK, Canada, and Australia. It unifies five functional modules—**Content Idea Management**, **Script Management**, **Publishing Tracker**, **Performance Tracker**, and **Publishing Goals & Pillar Balance**—alongside an executive **Dashboard** and local in-app notifications.

The project follows the **Waterfall SDLC**, enforces deliberate **Model-View-Controller (MVC)** separation in **Next.js (App Router) + TypeScript + Prisma + SQLite**, implements **three GoF design patterns across two categories** (**State** [Behavioral], **Observer** [Behavioral], and **Factory Method** [Creational]), applies **Test-Driven Development (TDD)** and **dependency mocking (`vi.mock`)** with **Vitest**, and adopts **Playwright** and **GitHub Actions CI** as self-directed tools beyond the sessional syllabus.

---

## 1. Project Overview & Problem Statement

### 1.1 Background
Wellvium produces short-form educational videos across **five content pillars**:
1. Brain Health & Psychology
2. Human Body & Health Facts
3. Sleep & Recovery
4. Nutrition & Fitness
5. Healthy Habits & Lifestyle

Videos are published across four platforms: **YouTube Shorts**, **Facebook Reels**, **Instagram Reels**, and **TikTok**.

### 1.2 Problem Statement & Solution
Managing ideas in notes apps, scripts in separate documents, publishing schedules in calendars, and metrics in spreadsheets leads to fragmented production tracking, invalid workflow jumps, missing platform links, and no cross-platform performance visibility. **Wellvium Content Planner** centralizes the entire single-user workflow in one local SQLite-backed application with zero paid hosting or external APIs.

### 1.3 Five Functional Modules (+ Dashboard)
1. **Module 1 — Content Idea Management (`/ideas`):** Create, edit, delete (with confirmation), categorize (5 pillars), prioritize (`LOW`, `MEDIUM`, `HIGH`), search by title, filter by category/status, and advance lifecycle states.
2. **Module 2 — Script Management (`/scripts`):** Author 1-to-1 scripts linked to ideas with narration, scene-by-scene visual cues, real-time word count, and configurable Words-Per-Minute (WPM) duration estimation.
3. **Module 3 — Publishing Tracker (`/publishing`):** Schedule one video across multiple platforms (stored as separate normalized `Publication` database rows per platform), edit schedules, mark as `PUBLISHED`, and save live video URLs.
4. **Module 4 — Performance Tracker (`/analytics`):** Manually record `views`, `likes`, `comments`, and `shares`; safely compute Engagement Rate `((Likes + Comments + Shares) / Views) × 100` (returning `0` when `Views = 0`); compare platforms via Recharts; rank top videos; and filter by platform & date range.
5. **Module 5 — Publishing Goals & Pillar Balance (`/goals`):** Define target video counts per Wellvium pillar/platform within date ranges, track live completion from `PUBLISHED` records, and inspect 5-pillar content balance.
6. **Dashboard (`/dashboard`):** Displays KPI counts, upcoming schedule timeline, recent content activity, manual performance summary, and Observer-generated in-app notifications.

---

## 2. Software Process Model (Waterfall Model)

We selected the **Waterfall Model** with documented defect feedback from Testing back to Implementation/Design:

```mermaid
flowchart TD
    P1["1. Requirement Analysis<br/>(Proposal, SRS, Use Cases)"] --> P2["2. System Design<br/>(MVC, ER/UML, Patterns, Wireframes)"]
    P2 --> P3["3. Implementation<br/>(Setup, DB, 5 Modules, 3 Patterns)"]
    P3 --> P4["4. Testing<br/>(TDD, Mocks, Vitest, RTL, Playwright E2E)"]
    P4 --> P5["5. Deployment<br/>(Local Build, Migration, Seed Verification)"]
    P5 --> P6["6. Maintenance<br/>(Defect Fixes, Regression Tests, Docs)"]
    P4 -. "Defect Fix / Design Correction" .-> P3
```

**Justification:**
- **Stable, Deterministic Requirements:** Fixed categories, priorities, platforms, 4-state lifecycle, and engagement rate formula were known upfront.
- **Bounded Single-User Scope:** No authentication, payments, or external API discovery uncertainty.
- **Academic Traceability:** Supports clean phase-gated artifacts, early test planning, and a 1-to-1 Requirements Traceability Matrix (`FR-*` → `Design` → `Code` → `TC-*`).

*(Full phase breakdown in [process-model.md](./process-model.md).)*

---

## 3. Requirements Analysis & Use Cases

- **Functional Requirements (`FR-01`–`FR-29`):** Cover all 5 modules, State transitions, Observer/Factory notifications, and Dashboard aggregation ([srs.md](./srs.md)).
- **Non-Functional Requirements (`NFR-01`–`NFR-07`):** Usability, Maintainability (strict MVC), Reliability, Local Performance (`< 300 ms`), Data Integrity (FKs & unique constraints), Input Validation, and Offline Portability.
- **Primary Actor:** **Wellvium Owner** (`UC-01`–`UC-11` in [use-case.md](./use-case.md)).

```mermaid
flowchart LR
    Owner(["Wellvium Owner"])
    subgraph WCP["Wellvium Content Planner"]
        UC1(["UC-01: Dashboard & Notifications"])
        UC2(["UC-02..03: Content Ideas & Search"])
        UC4(["UC-04: Lifecycle State Transitions"])
        UC5(["UC-05..06: Scripts & WPM Duration"])
        UC7(["UC-07..08: Multi-Platform Publishing"])
        UC9(["UC-09..10: Manual Metrics & Charts"])
        UC11(["UC-11: Publishing Goals & Pillar Balance"])
    end
    Owner --> UC1
    Owner --> UC2
    Owner --> UC4
    Owner --> UC5
    Owner --> UC7
    Owner --> UC9
    Owner --> UC11
```

---

## 4. System Design, MVC Architecture & Database

### 4.1 Deliberate MVC Separation in Next.js
Next.js App Router does not enforce MVC automatically; separation is enforced explicitly:
- **View (`src/app/**/page.tsx`, `src/components/**`):** Editorial UI (Tailwind CSS + DaisyUI + Recharts); zero Prisma imports or business math.
- **Controller (`src/app/api/**/route.ts`, `src/controllers/**`):** HTTP JSON parsing, error status mapping (`AppError` → `400/404/409`), delegation to Services.
- **Service & Pattern Layer (`src/services/**`, `src/patterns/**`):** Domain rules, duration/engagement calculations, goal progress, State transitions, Observer dispatch, and Factory creation.
- **Model (`prisma/schema.prisma`, `src/models/**`):** Normalized SQLite schema via Prisma ORM, repositories, and input validators.

```mermaid
flowchart TB
    User(["Wellvium Owner (Browser)"])
    subgraph View["VIEW LAYER (Pages & Components)"]
        Pages["/dashboard, /ideas, /scripts, /publishing, /analytics, /goals"]
    end
    subgraph Controller["CONTROLLER LAYER (Route Handlers & Controllers)"]
        Ctrl["Idea, Script, Publishing, Analytics, Goal, Dashboard Controllers"]
    end
    subgraph Service["SERVICE & PATTERN LAYER"]
        Svc["Services + State + Observer + Factory Method"]
    end
    subgraph Model["MODEL LAYER (Repositories & SQLite)"]
        DB[("Prisma ORM -> SQLite (6 Entities)")]
    end
    User --> Pages --> Ctrl --> Svc --> DB
```

### 4.2 Database ER Diagram (6 Normalized Entities)

```mermaid
erDiagram
    CONTENT_IDEA ||--o| SCRIPT : "has one"
    CONTENT_IDEA ||--o{ PUBLICATION : "scheduled across"
    PUBLICATION ||--o{ PERFORMANCE_METRIC : "tracks manual metrics"
    CONTENT_IDEA ||--o{ NOTIFICATION : "triggers"
    PUBLICATION ||--o{ NOTIFICATION : "reminds for"

    CONTENT_IDEA {
        int id PK
        string title
        string description
        string category
        string priority
        string status
        datetime createdAt
        datetime updatedAt
    }
    SCRIPT {
        int id PK
        int contentIdeaId FK, UK
        string videoTitle
        string content
        string visualInstructions
        int wpmAssumption
    }
    PUBLICATION {
        int id PK
        int contentIdeaId FK
        string platform
        datetime scheduledAt
        datetime publishedAt
        string publishedUrl
        string status
    }
    PERFORMANCE_METRIC {
        int id PK
        int publicationId FK
        int views
        int likes
        int comments
        int shares
        float engagementRate
        datetime recordedAt
    }
    NOTIFICATION {
        int id PK
        int contentIdeaId FK
        int publicationId FK
        string eventType
        string dedupeKey UK
        string title
        string message
        boolean isRead
    }
    PUBLISHING_GOAL {
        int id PK
        string title
        string category
        string platform
        int targetCount
        datetime periodStart
        datetime periodEnd
    }
```

*(Sequence diagrams, Activity diagram, and UI wireframes are detailed in [system-design.md](./system-design.md).)*

---

## 5. Design Patterns (3 Patterns Across 2 Categories)

| Pattern | Category | Problem Solved | Alternative Rejected | Implementation Path |
| :--- | :--- | :--- | :--- | :--- |
| **1. State Pattern** | **Behavioral** | Enforces valid sequential production stages (`IDEA → SCRIPTED → READY_FOR_PUBLISHING → PUBLISHED`) and prevents skipping or backward regression. | Centralized `switch (status)` helper or scattered `if/else` guards in controllers (harder to audit and violates Open/Closed). | `src/patterns/state/` (`ContentState`, `IdeaState`, `ScriptedState`, `ReadyForPublishingState`, `PublishedState`, `ContentStateContext`) |
| **2. Observer Pattern** | **Behavioral** | Decouples domain workflows (state change, publishing, deadline check, goal achievement) from local in-app notification persistence. | Hardcoding `notificationModel.create` calls directly inside `IdeaService`, `PublishingService`, and `GoalService` (tight coupling). | `src/patterns/observer/` (`ContentEventSubject`, `ContentObserver`, `InAppNotificationObserver`) |
| **3. Factory Method** | **Creational** | Encapsulates construction and `dedupeKey` formatting for 4 distinct notification types without polluting `InAppNotificationObserver`. | Inline `switch (event.type)` inside `InAppNotificationObserver.update()` or a mutable global Singleton manager. | `src/patterns/factory/` (`NotificationCreator`, `NotificationFactory`, 4 concrete creators) |

```mermaid
classDiagram
    class ContentStateContext {
        -ContentState currentState
        +transitionTo(target) ContentStatus
    }
    class ContentState {
        <<abstract>>
        +getAllowedTransitions()*
        +transitionTo(context, target)
    }
    ContentStateContext o--> ContentState
    IdeaState --|> ContentState
    ScriptedState --|> ContentState
    ReadyForPublishingState --|> ContentState
    PublishedState --|> ContentState
```

```mermaid
classDiagram
    class ContentEventSubject {
        +subscribe(observer)
        +notify(event)
    }
    class InAppNotificationObserver {
        +update(event)
    }
    class NotificationFactory {
        +buildPayload(event)
    }
    class NotificationCreator {
        <<abstract>>
        +createPayload(event)*
    }
    ContentEventSubject o--> InAppNotificationObserver
    InAppNotificationObserver --> NotificationFactory
    NotificationFactory --> NotificationCreator
    StatusChangedNotificationCreator --|> NotificationCreator
    PublicationPublishedNotificationCreator --|> NotificationCreator
    DeadlineApproachingNotificationCreator --|> NotificationCreator
    GoalAchievedNotificationCreator --|> NotificationCreator
```

---

## 6. Software Testing, TDD, Mocking & SQA

### 6.1 Testing Strategy & TDD / Mocking Evidence
- **TDD (Red → Green → Refactor):** Applied when developing `NotificationFactory` (`tests/unit/notification-factory.test.ts`) and Module 5 `goalService` (`tests/unit/goal-service-tdd.test.ts`). Tests were written and run first to observe Red import/assertion failures before implementing production modules.
- **Dependency Isolation with Mocks (`vi.mock`):** [services-mocked.test.ts](./../tests/unit/services-mocked.test.ts) and [goal-service-tdd.test.ts](./../tests/unit/goal-service-tdd.test.ts) mock `contentIdeaModel`, `publicationModel`, `goalModel`, and `contentEventSubject` to test service business rules without touching SQLite.
- **Integration, Component & E2E Tests:**
  - `tests/integration/api-and-db.test.ts` runs controllers + services against isolated `prisma/test.db`.
  - `tests/component/ui-components.test.tsx` tests React modals and live script/metric calculators via React Testing Library.
  - `tests/e2e/wellvium-workflow.spec.ts` runs the full 5-module user journey in Chromium via Playwright against isolated `prisma/e2e.db`.

### 6.2 Actual Verified Results & Quality Metrics
- **TypeScript (`npm.cmd run typecheck`):** Passed (`0` errors).
- **ESLint (`npm.cmd run lint`):** Passed (`0` warnings or errors).
- **Vitest (`npm.cmd run test:coverage`):** **8/8 test files, 24/24 tests passed (100%)**:
  - Overall tracked coverage (`controllers`, `models`, `patterns`, `services`): **86.45% Statements**, **73.86% Branches**, **96.05% Functions**.
  - `src/patterns/factory/`: **100%** Statements & Branches (`creators/`: **87.69%**).
  - `src/patterns/state/`: **100%** Statements, **95.83%** Branches.
  - `src/services/`: **89.39%** Statements, **96.42%** Functions.
- **Playwright E2E (`npm.cmd run test:e2e`):** **1/1 Chromium end-to-end workflow passed** across all 5 modules + Dashboard with `0` page errors (`TC-03`, `TC-14`, `TC-30`).
- **Defects Resolved (`DEF-01`, `DEF-02`):** Logged with root cause and regression test references in [sqa-plan.md](./sqa-plan.md).

---

## 7. Configuration Management (Git / GitHub) & CI/CD

- **Feature Branch Convention:** `feature/factory-pattern-and-mocks`, `feature/publishing-goals`, `feature/github-actions-ci`.
- **Merge Conflict Demonstration & Resolution:** Merging `feature/github-actions-ci` into `main` after `feature/publishing-goals` produced a genuine content conflict in `README.md` (Section 2). Both Vitest mocking details and GitHub Actions CI details were preserved manually and committed (`56aa8bb`); exact conflict markers are archived in [merge-conflict-resolution.txt](./../evidence/03-implementation/git-github/merge-conflict-resolution.txt).
- **Continuous Integration (`.github/workflows/ci.yml`):** Automatically runs `prisma generate`, `typecheck`, `lint`, `test:coverage`, `build`, and `playwright test` on `push` and `pull_request`.
- **GitHub Pull Requests (for Submission Screenshots):** Follow [git-workflow-and-conflict.md](./git-workflow-and-conflict.md) after pushing to your GitHub remote to capture 1 rejected/revised PR, 1 accepted PR, and green CI status.

---

## 8. New Tool / Technique (Self-Directed Learning)

Since the CSE 3206 sessional practiced **Git, GitHub, and Google Test (`gtest`)**, two modern SE tools beyond the syllabus were learned and applied:
1. **Playwright (vs. Selenium WebDriver):** Chosen for built-in auto-waiting, isolated browser contexts, automatic Next.js `webServer` management, and DOM error-context snapshots—which directly caught `DEF-01`.
2. **GitHub Actions CI (vs. Jenkins):** Chosen for serverless YAML CI tightly integrated with GitHub Pull Requests without maintaining an external Jenkins server.

---

## 9. Learning Log, Reflection Essay & AI Usage Declaration

- **Learning Log, 521-Word Reflection Essay & Next-Skill Plan (OpenAPI/Swagger + Zod):** Documented in full in [reflection-essay.md](./reflection-essay.md).
- **AI Tool Usage Statement:** Antigravity (Gemini) was used as an AI assistant for documentation structuring, boilerplate scaffolding, and debugging assistance; all architecture, design patterns, code, Git branches/merges, and test runs were reviewed and verified locally.

---

## 10. Evidence & Screenshot Appendix Checklist

Attach screenshots from `evidence/` when exporting this report to PDF:
- `evidence/01-requirement-analysis/` — Proposal, SRS, Use Case Diagram
- `evidence/02-system-design/` — MVC Architecture, ER Diagram, Pattern UML Diagrams
- `evidence/03-implementation/git-github/` — Commit graph, Merge Conflict resolution, GitHub PRs (accepted & revised/rejected), GitHub Actions CI run
- `evidence/04-testing/` — Vitest coverage terminal screenshot, Playwright E2E terminal screenshot
- `evidence/06-final-application/` — Final UI screenshots of Dashboard, Content Ideas, Scripts, Publishing, Analytics, and Goals
