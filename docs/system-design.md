# System Design — Wellvium Content Planner

**Version:** 1.0  
**Date:** 2026-12-04  
**Architecture Style:** Model-View-Controller (MVC) + Service & Pattern Layer  

---

## 1. MVC Architecture in Next.js (App Router)

Next.js App Router does **not** automatically enforce MVC. In Wellvium Content Planner, MVC separation is **deliberately structured and enforced** across layers so presentation, HTTP request coordination, business rules, and database persistence stay cleanly decoupled:

| MVC Layer | Project Location | Responsibilities | Strict Boundaries |
| :--- | :--- | :--- | :--- |
| **View** | `src/app/**/page.tsx`, `src/components/**`, `src/hooks/**` | Renders UI pages, forms, tables, DaisyUI modals, Recharts charts, loading/empty/error states; dispatches `fetch` calls to API controllers. | **Never** imports Prisma or executes SQL/DB queries; **never** owns core domain state transitions or formula logic. |
| **Controller** | `src/app/api/**/route.ts`, `src/controllers/**` | Parses HTTP requests, validates payloads, handles status codes/JSON responses, delegates operations to Services. | **Never** writes raw business algorithms or direct multi-table SQL; delegates to Services. |
| **Service & Pattern Layer** | `src/services/**`, `src/patterns/state/**`, `src/patterns/observer/**` | Executes business workflows (word count/WPM duration, engagement rate math, State transitions, Observer event dispatching, deadline checks). | Framework-agnostic TypeScript testable directly with Vitest without HTTP overhead. |
| **Model** | `prisma/schema.prisma`, `src/models/**`, `src/lib/prisma.ts`, `src/types/**` | Defines normalized relational entities (`ContentIdea`, `Script`, `Publication`, `PerformanceMetric`, `Notification`), data access repositories, and domain validation schemas. | Encapsulates all Prisma ORM queries; keeps persistence details out of Views and Controllers. |

### Planned Folder Structure

```text
src/
├── app/
│   ├── layout.tsx              # Dark sidebar + light main workspace shell
│   ├── page.tsx                # Redirects to /dashboard
│   ├── dashboard/page.tsx      # Dashboard View
│   ├── ideas/page.tsx          # Module 1: Content Idea Management View
│   ├── scripts/page.tsx        # Module 2: Script Management View
│   ├── publishing/page.tsx     # Module 3: Publishing Tracker View
│   ├── analytics/page.tsx      # Module 4: Performance Tracker View
│   └── api/
│       ├── dashboard/route.ts
│       ├── ideas/route.ts
│       ├── ideas/[id]/route.ts
│       ├── ideas/[id]/transition/route.ts
│       ├── scripts/route.ts
│       ├── scripts/[id]/route.ts
│       ├── publications/route.ts
│       ├── publications/[id]/route.ts
│       ├── analytics/route.ts
│       └── notifications/route.ts
├── components/
│   ├── layout/                 # Sidebar, PageHeader, Toast/Alert feedback
│   ├── dashboard/              # StatCards, ActivityFeed, UpcomingSchedule, NotificationPanel
│   ├── ideas/                  # IdeaTable, IdeaFormModal, IdeaFilters, DeleteConfirmModal
│   ├── scripts/                # ScriptEditor, DurationEstimator, ScriptList
│   ├── publishing/             # ScheduleModal, PublicationTable, MarkPublishedModal
│   └── analytics/              # MetricsFormModal, PlatformCharts, TopVideosTable, AnalyticsFilters
├── controllers/                # HTTP request/response coordinators per module
├── models/                     # Prisma repository wrappers & domain validation
├── services/                   # Business logic & calculations
├── patterns/
│   ├── state/                  # State Pattern (Content lifecycle)
│   └── observer/               # Observer Pattern (In-app notifications)
├── lib/                        # Prisma singleton client, shared formatters/constants
├── hooks/                      # Client data-fetching & UI state hooks
└── types/                      # Shared TypeScript interfaces & DTOs
```

---

## 2. System Architecture Diagram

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
        State["State Pattern: IDEA -> SCRIPTED -> READY_FOR_PUBLISHING -> PUBLISHED"]
        Obs["Observer Pattern: ContentEventSubject -> InAppNotificationObserver"]
        Fac["Factory Method: NotificationFactory -> Concrete Creators"]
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

---

## 3. Database Design

### 3.1 Normalized Relational Schema

1. **`ContentIdea`**
   - `id` (Int, PK, autoincrement)
   - `title` (String, required)
   - `description` (String, optional / default `""`)
   - `category` (String, required — 5 fixed Wellvium pillars)
   - `priority` (String, required — `LOW` | `MEDIUM` | `HIGH`)
   - `status` (String, required, default `IDEA` — `IDEA` | `SCRIPTED` | `READY_FOR_PUBLISHING` | `PUBLISHED`)
   - `createdAt` (DateTime, default `now()`)
   - `updatedAt` (DateTime, `@updatedAt`)

2. **`Script`**
   - `id` (Int, PK, autoincrement)
   - `contentIdeaId` (Int, FK → `ContentIdea.id`, **Unique** — enforces 1-to-1 with `ContentIdea`, `onDelete: Cascade`)
   - `videoTitle` (String, required)
   - `content` (String, required — narration body)
   - `visualInstructions` (String, required — scene-by-scene cues)
   - `wpmAssumption` (Int, default `140`)
   - `createdAt` (DateTime, default `now()`)
   - `updatedAt` (DateTime, `@updatedAt`)

3. **`Publication`** (One row per platform per video)
   - `id` (Int, PK, autoincrement)
   - `contentIdeaId` (Int, FK → `ContentIdea.id`, required, `onDelete: Cascade`)
   - `platform` (String, required — `YouTube Shorts` | `Facebook Reels` | `Instagram Reels` | `TikTok`)
   - `scheduledAt` (DateTime, required)
   - `publishedAt` (DateTime, nullable)
   - `publishedUrl` (String, nullable)
   - `status` (String, required, default `SCHEDULED` — `SCHEDULED` | `PUBLISHED`)
   - `createdAt` (DateTime, default `now()`)
   - `updatedAt` (DateTime, `@updatedAt`)
   - **Unique Constraint:** `@@unique([contentIdeaId, platform])` so a video can have at most one tracking record per distinct platform while supporting all 4 platforms separately.

4. **`PerformanceMetric`**
   - `id` (Int, PK, autoincrement)
   - `publicationId` (Int, FK → `Publication.id`, required, `onDelete: Cascade`)
   - `views` (Int, required, default `0`)
   - `likes` (Int, required, default `0`)
   - `comments` (Int, required, default `0`)
   - `shares` (Int, required, default `0`)
   - `engagementRate` (Float, required, default `0.0`)
   - `recordedAt` (DateTime, default `now()`)
   - `createdAt` (DateTime, default `now()`)
   - `updatedAt` (DateTime, `@updatedAt`)

5. **`Notification`**
   - `id` (Int, PK, autoincrement)
   - `contentIdeaId` (Int, nullable FK → `ContentIdea.id`, `onDelete: Cascade`)
   - `publicationId` (Int, nullable FK → `Publication.id`, `onDelete: Cascade`)
   - `eventType` (String, required — `STATUS_CHANGED` | `DEADLINE_APPROACHING` | `PUBLICATION_PUBLISHED` | `GOAL_ACHIEVED`)
   - `dedupeKey` (String, nullable, `@unique` — prevents duplicate deadline/goal reminders)
   - `title` (String, required)
   - `message` (String, required)
   - `isRead` (Boolean, default `false`)
   - `createdAt` (DateTime, default `now()`)

6. **`PublishingGoal`** (Module 5: Weekly Publishing Goals & Pillar Balance)
   - `id` (Int, PK, autoincrement)
   - `title` (String, required)
   - `category` (String, required — one of 5 Wellvium pillars or `"ALL"`)
   - `platform` (String, required — one of 4 platforms or `"ALL"`)
   - `targetCount` (Int, required — positive integer)
   - `periodStart` (DateTime, required)
   - `periodEnd` (DateTime, required)
   - `notes` (String, default `""`)
   - `createdAt` (DateTime, default `now()`)
   - `updatedAt` (DateTime, `@updatedAt`)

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

---

## 4. UML Class Diagram

```mermaid
classDiagram
    class ContentIdea {
        +number id
        +string title
        +string description
        +ContentCategory category
        +Priority priority
        +ContentStatus status
        +Date createdAt
        +Date updatedAt
    }

    class Script {
        +number id
        +number contentIdeaId
        +string videoTitle
        +string content
        +string visualInstructions
        +number wpmAssumption
        +Date updatedAt
    }

    class Publication {
        +number id
        +number contentIdeaId
        +Platform platform
        +Date scheduledAt
        +Date publishedAt
        +string publishedUrl
        +PublicationStatus status
    }

    class PerformanceMetric {
        +number id
        +number publicationId
        +number views
        +number likes
        +number comments
        +number shares
        +number engagementRate
        +Date recordedAt
    }

    class Notification {
        +number id
        +string eventType
        +string dedupeKey
        +string title
        +string message
        +boolean isRead
        +Date createdAt
    }

    class ContentStateContext {
        -ContentState state
        +getStatus() ContentStatus
        +transitionTo(target: ContentStatus) ContentStatus
    }

    class ContentState {
        <<interface>>
        +status ContentStatus
        +canTransitionTo(target: ContentStatus) boolean
        +transitionTo(context: ContentStateContext, target: ContentStatus) ContentState
    }

    class ContentEventSubject {
        -ContentObserver[] observers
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

    ContentIdea "1" --> "0..1" Script
    ContentIdea "1" --> "0..*" Publication
    Publication "1" --> "0..*" PerformanceMetric
    ContentStateContext --> ContentState
    ContentEventSubject o--> ContentObserver
    InAppNotificationObserver ..|> ContentObserver
```

---

## 5. Sequence Diagrams

### 5.1 Content Lifecycle Transition & Observer Notification

```mermaid
sequenceDiagram
    actor Owner as Wellvium Owner
    participant UI as Ideas / Scripts View
    participant Ctrl as TransitionController
    participant Svc as IdeaService
    participant State as ContentStateContext
    participant Repo as ContentIdeaModel
    participant Bus as ContentEventSubject
    participant Obs as InAppNotificationObserver

    Owner->>UI: Click "Advance to READY_FOR_PUBLISHING"
    UI->>Ctrl: PATCH /api/ideas/[id]/transition
    Ctrl->>Svc: transitionIdeaStatus(id, targetStatus)
    Svc->>Repo: findById(id)
    Repo-->>Svc: idea (status = SCRIPTED)
    Svc->>State: new ContentStateContext(idea.status)
    Svc->>State: transitionTo(READY_FOR_PUBLISHING)
    alt Valid Transition
        State-->>Svc: READY_FOR_PUBLISHING
        Svc->>Repo: updateStatus(id, READY_FOR_PUBLISHING)
        Svc->>Bus: notify({ type: "STATUS_CHANGED", ... })
        Bus->>Obs: update(event)
        Obs->>Repo: createNotification(...)
        Svc-->>Ctrl: updatedIdea
        Ctrl-->>UI: 200 OK + updatedIdea
    else Invalid Transition (e.g. IDEA -> PUBLISHED)
        State-->>Svc: throws InvalidStateTransitionError
        Svc-->>Ctrl: error
        Ctrl-->>UI: 400 Bad Request + error message
    end
```

### 5.2 Schedule Publication, Mark Published & Record Performance Metrics

```mermaid
sequenceDiagram
    actor Owner as Wellvium Owner
    participant UI as Publishing / Analytics View
    participant PubCtrl as PublicationController
    participant PubSvc as PublishingService
    participant PerfCtrl as AnalyticsController
    participant PerfSvc as AnalyticsService
    participant DB as SQLite via Prisma Models

    Owner->>UI: Select 2 platforms + scheduledAt, submit
    UI->>PubCtrl: POST /api/publications
    PubCtrl->>PubSvc: schedulePublications(ideaId, platforms, scheduledAt)
    PubSvc->>DB: Create 2 separate Publication rows (SCHEDULED)
    PubCtrl-->>UI: 201 Created

    Owner->>UI: Mark Published + enter publishedUrl
    UI->>PubCtrl: PATCH /api/publications/[id]
    PubCtrl->>PubSvc: markPublished(id, publishedAt, publishedUrl)
    PubSvc->>DB: Update Publication (PUBLISHED) + State transition if eligible
    PubSvc->>DB: Notify Observer (PUBLISHED)
    PubCtrl-->>UI: 200 OK

    Owner->>UI: Enter views, likes, comments, shares
    UI->>PerfCtrl: POST /api/analytics
    PerfCtrl->>PerfSvc: recordMetric(publicationId, metrics)
    PerfSvc->>PerfSvc: calculateEngagementRate(views, likes, comments, shares)
    PerfSvc->>DB: Save PerformanceMetric
    PerfCtrl-->>UI: 201 Created + computed engagementRate
```

---

## 6. Activity Diagram (End-to-End Content Production Workflow)

```mermaid
flowchart TD
    Start(["Start"]) --> CreateIdea["Create Content Idea<br/>(Status: IDEA)"]
    CreateIdea --> WriteScript["Write Script & Visual Instructions<br/>(Word Count + WPM Duration)"]
    WriteScript --> StateScripted["Transition via State Pattern<br/>(IDEA → SCRIPTED)"]
    StateScripted --> ReadyCheck{"Ready for<br/>Publishing?"}
    ReadyCheck -- No --> EditScript["Edit / Refine Script"]
    EditScript --> ReadyCheck
    ReadyCheck -- Yes --> StateReady["Transition via State Pattern<br/>(SCRIPTED → READY_FOR_PUBLISHING)"]
    StateReady --> Schedule["Select 1..4 Platforms & Schedule Date<br/>(1 Publication Row per Platform)"]
    Schedule --> DeadlineEval["Dashboard Load Evaluates Deadlines<br/>(Observer Creates Reminder Once)"]
    DeadlineEval --> MarkPub["Mark Platform Record as PUBLISHED<br/>+ Save Video URL"]
    MarkPub --> StatePub["Transition Idea to PUBLISHED<br/>(via State Pattern)"]
    StatePub --> LogMetrics["Manually Record Views, Likes,<br/>Comments & Shares"]
    LogMetrics --> Analyze["Compute Engagement Rate & View<br/>Platform Comparison Charts"]
    Analyze --> Stop(["End"])
```

---

## 7. Initial UI Wireframes

### 7.1 Application Shell & Dashboard (`/dashboard`)

```text
+--------------------+--------------------------------------------------------------+
|  WELLVIUM PLANNER  |  Dashboard                              [Check Deadlines]   |
|  Single-User Suite |--------------------------------------------------------------|
|                    |  +------------+ +------------+ +------------+ +------------+ |
|  > Dashboard       |  | Ideas: 12  | | Scripts: 8 | | Upcoming:4 | | Published:6| |
|    Content Ideas   |  +------------+ +------------+ +------------+ +------------+ |
|    Scripts         |                                                              |
|    Publishing      |  +----------------------------+ +--------------------------+ |
|    Analytics       |  | Upcoming Schedule          | | In-App Notifications (2) | |
|                    |  | - Sleep Hacks (YT) Tomorrow| | * Deadline: YT Shorts    | |
|                    |  | - Hydration (TT)   In 3d   | | * State -> SCRIPTED      | |
|                    |  +----------------------------+ +--------------------------+ |
|                    |  +----------------------------+ +--------------------------+ |
|                    |  | Recent Content Activity    | | Performance Summary      | |
|                    |  | - [HIGH] Deep Work  IDEA   | | Avg Engagement: 6.4%     | |
|                    |  | - [MED]  REM Sleep  PUB    | | Top Platform: YT Shorts  | |
|                    |  +----------------------------+ +--------------------------+ |
+--------------------+--------------------------------------------------------------+
```

### 7.2 Module Workspaces (`/ideas`, `/scripts`, `/publishing`, `/analytics`)

```text
[/ideas]
+-------------------------------------------------------------------+
| Content Ideas                                        [+ New Idea] |
| [Search by title...]  [Category: All v]  [Status: All v]          |
|-------------------------------------------------------------------|
| Title               | Category        | Priority | Status  | Acts |
| Deep Sleep Protocol | Sleep & Recov.  | HIGH     | SCRIPTED| Edit |
+-------------------------------------------------------------------+

[/scripts]
+-------------------------------------------------------------------+
| Script Manager                                    [WPM: 140  Save]|
| Select Idea: [Deep Sleep Protocol v]   Words: 168 | Est: 01:12    |
| Video Title: [________________________________________________]   |
| Narration:   [________________________________________________]   |
| Visual Cues: [Scene 1: ... Scene 2: ...                       ]   |
+-------------------------------------------------------------------+

[/publishing]
+-------------------------------------------------------------------+
| Publishing Tracker                             [+ Schedule Video] |
| Tabs: [Upcoming (4)] [Published (6)] [All (10)]                   |
| Video               | Platform      | Date       | Status   | URL |
| Deep Sleep Protocol | YouTube Shorts| 2026-12-06 | SCHEDULED| -   |
+-------------------------------------------------------------------+

[/analytics]
+-------------------------------------------------------------------+
| Performance Tracker       Badge: [Manually Entered Metrics Only]  |
| Filters: [Platform: All v] [From: date] [To: date] [+ Log Metrics]|
| [ Bar Chart: Avg Engagement % & Views by Platform (Recharts) ]    |
| Top Videos Table: Title | Platform | Views | Likes | Eng. Rate %  |
+-------------------------------------------------------------------+
```

---

## 8. Phase 2 Design Review Checklist & Resolutions

Performed prior to Phase 3 (Implementation):
- [x] **Requirement Coverage:** All `FR-01`–`FR-25` and `NFR-01`–`NFR-07` map cleanly to database entities, MVC modules, and planned test cases (`TC-01`–`TC-24`).
- [x] **MVC Boundary Check:** Views contain no Prisma queries; API Route Handlers delegate to Controllers/Services; business formulas and patterns reside in `src/services/` and `src/patterns/`.
- [x] **Database Relationship Check:** `Script.contentIdeaId` is `@unique` (1-to-1); `Publication` uses `@@unique([contentIdeaId, platform])` so each platform is a distinct normalized row; cascade deletes prevent orphan records.
- [x] **Multi-Platform Publish Edge Case Resolved:** When marking a `Publication` as `PUBLISHED`:
  - If parent `ContentIdea` is in `READY_FOR_PUBLISHING`, `PublishingService` transitions it to `PUBLISHED` via `ContentStateContext`.
  - If parent `ContentIdea` is already `PUBLISHED` (e.g., second platform for the same video), the idea remains `PUBLISHED` without throwing a redundant transition error.
  - If parent `ContentIdea` is still `IDEA` or `SCRIPTED`, marking a publication `PUBLISHED` is rejected via `ContentStateContext` so an `IDEA` can never bypass the lifecycle to become `PUBLISHED`.
