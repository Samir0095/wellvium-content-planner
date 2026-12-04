# Wellvium Content Planner

> **Design and Development of a Personal Content Planning and Performance Tracking System for Wellvium**  
> University Software Engineering Sessional Project — Built following the **Waterfall SDLC**, **MVC Architecture**, **State & Observer Design Patterns**, **Automated Testing**, and **SQA** practices.

---

## 1. Project Overview

**Wellvium Content Planner** is a single-user local web application built for the Wellvium health and wellness short-form video brand (targeting USA, UK, Canada, and Australia) across five core content pillars:

1. Brain Health & Psychology
2. Human Body & Health Facts
3. Sleep & Recovery
4. Nutrition & Fitness
5. Healthy Habits & Lifestyle

It manages the complete workflow across **YouTube Shorts**, **Facebook Reels**, **Instagram Reels**, and **TikTok** through **five functional modules**:

1. **Content Idea Management** (`/ideas`) — Create, edit, confirm-delete, categorize, prioritize, search, and filter ideas.
2. **Script Management** (`/scripts`) — Write narration and scene-by-scene visual instructions linked 1-to-1 to ideas with live word count and configurable WPM duration estimation.
3. **Publishing Tracker** (`/publishing`) — Schedule platform-specific releases (separate DB record per platform), edit schedules, mark published, and save live video URLs.
4. **Performance Tracker** (`/analytics`) — Manually enter views, likes, comments, and shares; safely calculate Engagement Rate; compare platforms via Recharts; rank top videos; and filter by platform & date range.
5. **Publishing Goals & Pillar Balance** (`/goals`) — Set target video counts across Wellvium pillars/platforms and monitor 5-pillar content balance.

---

## 2. Technology Stack

- **Frontend (View):** Next.js (App Router), React, TypeScript, Tailwind CSS, DaisyUI, Recharts
- **Backend (Controller / Service / Model):** Next.js Route Handlers, TypeScript Service & Model Layers
- **Database & ORM:** SQLite + Prisma ORM
- **Testing & Mocking:** Vitest (`vi.mock` dependency isolation + V8 coverage), React Testing Library, Playwright (E2E)
- **CI/CD & Version Control:** GitHub Actions (`.github/workflows/ci.yml`), Git & GitHub (`feature/*` branches + Pull Requests)

---

## 3. Core Architecture & Design Diagrams

### 3.1 MVC System Architecture

```mermaid
flowchart TB
    User(["Wellvium Owner (Browser)"])

    subgraph View["VIEW LAYER (Next.js Pages & React Components)"]
        Pages["Pages: /dashboard, /ideas, /scripts, /publishing, /analytics, /goals"]
        UI["Components: Forms, Tables, Modals, Recharts"]
    end

    subgraph Controller["CONTROLLER LAYER (Route Handlers & Controllers)"]
        API["Next.js API Routes (/api/*)"]
        Ctrl["Controllers: Idea, Script, Publishing, Analytics, Goal, Dashboard"]
    end

    subgraph Service["SERVICE & PATTERN LAYER"]
        Svc["Services: Idea, Script, Publishing, Analytics, Goal, Dashboard"]
        State["State Pattern (Behavioral): IDEA -> SCRIPTED -> READY_FOR_PUBLISHING -> PUBLISHED"]
        Obs["Observer Pattern (Behavioral): ContentEventSubject -> InAppNotificationObserver"]
        Fac["Factory Method (Creational): NotificationFactory -> Concrete Creators"]
    end

    subgraph Model["MODEL LAYER (Prisma Repositories & SQLite)"]
        Repo["Model Repositories (src/models/*)"]
        Prisma["Prisma Client"]
        DB[("SQLite Database")]
    end

    User --> Pages
    Pages --> UI
    UI -->|HTTP JSON| API
    API --> Ctrl
    Ctrl --> Svc
    Svc --> State
    Svc --> Obs
    Svc --> Repo
    Obs --> Repo
    Repo --> Prisma
    Prisma --> DB
```

### 3.2 Entity-Relationship (ER) Diagram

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
        datetime createdAt
        datetime updatedAt
    }

    PUBLICATION {
        int id PK
        int contentIdeaId FK
        string platform
        datetime scheduledAt
        datetime publishedAt
        string publishedUrl
        string status
        datetime createdAt
        datetime updatedAt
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
        datetime createdAt
        datetime updatedAt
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
        datetime createdAt
    }

    PUBLISHING_GOAL {
        int id PK
        string title
        string category
        string platform
        int targetCount
        datetime periodStart
        datetime periodEnd
        string notes
        datetime createdAt
        datetime updatedAt
    }
```

### 3.3 State Pattern — Content Production Lifecycle

```mermaid
stateDiagram-v2
    [*] --> IDEA
    IDEA --> SCRIPTED : transitionTo(SCRIPTED) / Script created
    SCRIPTED --> READY_FOR_PUBLISHING : transitionTo(READY_FOR_PUBLISHING)
    READY_FOR_PUBLISHING --> PUBLISHED : transitionTo(PUBLISHED) / Publication marked published
    PUBLISHED --> [*]
```

### 3.4 Observer Pattern — In-App Notification Dispatch

```mermaid
classDiagram
    class ContentEventSubject {
        -Set~ContentObserver~ observers
        +subscribe(observer: ContentObserver) void
        +unsubscribe(observer: ContentObserver) void
        +notify(event: DomainEvent) Promise~void~
    }

    class ContentObserver {
        <<interface>>
        +update(event: DomainEvent) Promise~void~
    }

    class InAppNotificationObserver {
        +update(event: DomainEvent) Promise~void~
    }

    ContentEventSubject o--> ContentObserver
    InAppNotificationObserver ..|> ContentObserver
```

### 3.5 Factory Method Pattern (Creational) — Notification Payload Creators

```mermaid
classDiagram
    class InAppNotificationObserver {
        +update(event: DomainEvent) Promise~void~
    }
    class NotificationFactory {
        +getCreator(eventType) NotificationCreator
        +buildPayload(event) CreateNotificationInput
    }
    class NotificationCreator {
        <<abstract>>
        +createPayload(event)* CreateNotificationInput
    }
    InAppNotificationObserver --> NotificationFactory
    NotificationFactory --> NotificationCreator
    StatusChangedNotificationCreator --|> NotificationCreator
    PublicationPublishedNotificationCreator --|> NotificationCreator
    DeadlineApproachingNotificationCreator --|> NotificationCreator
    GoalAchievedNotificationCreator --|> NotificationCreator
```

---

## 4. Setup & Run Commands

```bash
# 1. Install dependencies
npm.cmd install

# 2. Run Prisma SQLite migration
npx.cmd prisma migrate dev

# 3. Seed realistic sample data (optional)
npm.cmd run db:seed

# 4. Run locally
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 5. Testing & Quality Checks

```bash
# TypeScript & ESLint
npm.cmd run typecheck
npm.cmd run lint

# Vitest (Unit, Integration, React Testing Library + Coverage)
npm.cmd test
npm.cmd run test:coverage

# Playwright End-to-End Tests
npm.cmd run test:e2e

# Production Build
npm.cmd run build
```

---

## 6. Documentation & Evidence

- [`docs/`](./docs/) — [Project Report](./docs/project-report.md), [Project Proposal](./docs/project-proposal.md), [SRS](./docs/srs.md), [Process Model](./docs/process-model.md), [Use Cases](./docs/use-case.md), [System Design](./docs/system-design.md), [Design Patterns](./docs/design-patterns.md), [Test Plan](./docs/test-plan.md), [Test Cases](./docs/test-cases.md), [SQA Plan](./docs/sqa-plan.md), [User Manual](./docs/user-manual.md), [Development Log](./docs/development-log.md), [Learning Log & Reflection Essay](./docs/reflection-essay.md), [Git Workflow & Merge Conflict](./docs/git-workflow-and-conflict.md)
- [`evidence/`](./evidence/) — Organized SDLC artifacts, generated test/coverage outputs, and milestone screenshots

<!-- Draft submission check -->
