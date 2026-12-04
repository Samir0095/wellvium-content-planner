# Design Patterns Documentation — Wellvium Content Planner

**Version:** 1.0  
**Date:** 2026-12-04  
**Implemented Patterns:** Exactly Two (**State Pattern** and **Observer Pattern**)  

---

## 1. Design Pattern Selection Policy

Per the project specification, Wellvium Content Planner implements **exactly two** GoF design patterns—**State** and **Observer**—because each addresses a genuine domain requirement. No extraneous patterns are added merely for demonstration.

---

## 2. State Pattern — Content Production Lifecycle

### 2.1 Problem Being Solved
A `ContentIdea` moves through four strictly ordered production stages:
`IDEA` → `SCRIPTED` → `READY_FOR_PUBLISHING` → `PUBLISHED`.

Without an explicit behavioral pattern, transition rules tend to get duplicated across API routes, UI buttons, and services as scattered `if/else` or `switch` blocks. That makes it easy for an `IDEA` to jump straight to `PUBLISHED` or for a `PUBLISHED` item to regress to `SCRIPTED`.

### 2.2 Why the State Pattern Is Appropriate
- Each lifecycle stage has distinct transition rules and permitted next states.
- Encapsulating each state in its own class ensures invalid transitions fail consistently with domain-specific errors regardless of which controller or workflow triggers them.
- Adding or auditing transition constraints requires inspecting only the concrete state classes in `src/patterns/state/`.

### 2.3 Participating Classes & Interfaces

| Participant | File (Planned) | Responsibility |
| :--- | :--- | :--- |
| **`ContentState` (Interface / Abstract Base)** | `src/patterns/state/ContentState.ts` | Declares `readonly status`, `getAllowedTransitions()`, `canTransitionTo(target)`, and `transitionTo(context, target)`. |
| **`IdeaState` (Concrete State)** | `src/patterns/state/states/IdeaState.ts` | Permits transition **only** to `SCRIPTED`. Rejects direct jumps to `READY_FOR_PUBLISHING` or `PUBLISHED`. |
| **`ScriptedState` (Concrete State)** | `src/patterns/state/states/ScriptedState.ts` | Permits transition **only** to `READY_FOR_PUBLISHING`. |
| **`ReadyForPublishingState` (Concrete State)** | `src/patterns/state/states/ReadyForPublishingState.ts` | Permits transition **only** to `PUBLISHED`. |
| **`PublishedState` (Concrete State)** | `src/patterns/state/states/PublishedState.ts` | Terminal production state; rejects transitions back to `IDEA`, `SCRIPTED`, or `READY_FOR_PUBLISHING`. |
| **`ContentStateContext` (Context)** | `src/patterns/state/ContentStateContext.ts` | Instantiates the concrete state corresponding to a persisted status, delegates `transitionTo(target)`, updates current state, and exposes allowed next states. |
| **`InvalidStateTransitionError`** | `src/patterns/state/InvalidStateTransitionError.ts` | Domain exception thrown when an invalid transition is attempted. |

### 2.4 UML State & Class Representation

```mermaid
stateDiagram-v2
    [*] --> IDEA
    IDEA --> SCRIPTED : transitionTo(SCRIPTED) / Script created
    SCRIPTED --> READY_FOR_PUBLISHING : transitionTo(READY_FOR_PUBLISHING)
    READY_FOR_PUBLISHING --> PUBLISHED : transitionTo(PUBLISHED) / Publication marked published
    PUBLISHED --> [*]
```

```mermaid
classDiagram
    class ContentStateContext {
        -ContentState currentState
        +constructor(initialStatus: ContentStatus)
        +getStatus() ContentStatus
        +getAllowedTransitions() ContentStatus[]
        +canTransitionTo(target: ContentStatus) boolean
        +transitionTo(target: ContentStatus) ContentStatus
    }

    class ContentState {
        <<abstract>>
        +ContentStatus status
        +getAllowedTransitions()* ContentStatus[]
        +canTransitionTo(target: ContentStatus) boolean
        +transitionTo(context: ContentStateContext, target: ContentStatus) ContentState
    }

    class IdeaState {
        +status = IDEA
        +getAllowedTransitions() [SCRIPTED]
    }
    class ScriptedState {
        +status = SCRIPTED
        +getAllowedTransitions() [READY_FOR_PUBLISHING]
    }
    class ReadyForPublishingState {
        +status = READY_FOR_PUBLISHING
        +getAllowedTransitions() [PUBLISHED]
    }
    class PublishedState {
        +status = PUBLISHED
        +getAllowedTransitions() []
    }

    ContentStateContext o--> ContentState
    IdeaState --|> ContentState
    ScriptedState --|> ContentState
    ReadyForPublishingState --|> ContentState
    PublishedState --|> ContentState
```

### 2.5 How Transitions Work in Application Workflows
1. **Manual Status Update:** User clicks a valid next-state action in `/ideas` → `IdeaController` → `IdeaService.transitionStatus()` → `ContentStateContext.transitionTo(target)`.
2. **Script Creation Integration:** Saving a new script for an idea currently in `IDEA` automatically calls `IdeaService.transitionStatus(id, "SCRIPTED")` through `ContentStateContext`.
3. **Publishing Integration:** Marking a `Publication` as `PUBLISHED` checks the parent idea's state via `ContentStateContext`; if in `READY_FOR_PUBLISHING`, it transitions cleanly to `PUBLISHED`.

---

## 3. Observer Pattern — In-App Notifications

### 3.1 Problem Being Solved
Several events in Wellvium Content Planner need to generate local in-app alerts:
1. A `ContentIdea` transitions between lifecycle states (`STATUS_CHANGED`).
2. A `Publication` is marked as `PUBLISHED` (`PUBLISHED`).
3. An upcoming `Publication` has a scheduled deadline approaching within 48 hours (`DEADLINE_APPROACHING`), evaluated when the dashboard loads or refreshes.

Embedding Prisma `Notification.create(...)` logic directly inside `IdeaService`, `ScriptService`, and `PublishingService` tightly couples core domain operations to notification persistence and duplicate-suppression rules.

### 3.2 Why the Observer Pattern Is Appropriate
- **Loose Coupling:** Domain services (`Subject` callers) simply emit structured domain events without knowing how notifications are formatted, deduplicated, or stored.
- **Single Responsibility:** Notification persistence and duplicate-deadline protection stay isolated inside dedicated Observer classes.
- **Testability:** In unit tests, mock observers can subscribe to `ContentEventSubject` to assert exact event payloads without touching SQLite, while integration tests verify `InAppNotificationObserver` persists rows and avoids duplicate reminders.

### 3.3 Subject & Observer Responsibilities

| Participant | File (Planned) | Responsibility |
| :--- | :--- | :--- |
| **`DomainEvent` (Event Contract)** | `src/patterns/observer/types.ts` | Union type for `STATUS_CHANGED`, `PUBLICATION_PUBLISHED`, and `DEADLINE_APPROACHING` events. |
| **`ContentObserver` (Observer Interface)** | `src/patterns/observer/ContentObserver.ts` | Declares `update(event: DomainEvent): Promise<void>`. |
| **`ContentEventSubject` (Concrete Subject)** | `src/patterns/observer/ContentEventSubject.ts` | Maintains registered observers (`subscribe`, `unsubscribe`), dispatches `notify(event)` sequentially/safely to all subscribers. |
| **`InAppNotificationObserver` (Concrete Observer)** | `src/patterns/observer/InAppNotificationObserver.ts` | Translates domain events into `Notification` records via `NotificationModel`; uses `dedupeKey` (e.g., `deadline:<publicationId>:<YYYY-MM-DD>`) to prevent duplicate deadline notifications on repeated dashboard refreshes. |
| **Event Bus Registry** | `src/patterns/observer/notificationBus.ts` | Wires `InAppNotificationObserver` into a shared `ContentEventSubject` instance used by services. |

### 3.4 UML Class & Sequence Representation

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
        -NotificationRepository repo
        +update(event: DomainEvent) Promise~void~
    }

    ContentEventSubject o--> ContentObserver
    InAppNotificationObserver ..|> ContentObserver
```

```mermaid
sequenceDiagram
    participant Dash as DashboardService
    participant PubRepo as PublicationModel
    participant Bus as ContentEventSubject
    participant Obs as InAppNotificationObserver
    participant NotifRepo as NotificationModel

    Dash->>PubRepo: findUpcomingWithinHours(48)
    PubRepo-->>Dash: [Pub #4 (YouTube Shorts, due tomorrow)]
    Dash->>Bus: notify({ type: "DEADLINE_APPROACHING", publicationId: 4, ... })
    Bus->>Obs: update(event)
    Obs->>NotifRepo: createIfNotExistsByDedupeKey("deadline:4:2026-12-05", ...)
    NotifRepo-->>Obs: Created (1st load) or Ignored (subsequent refresh)
```

### 3.5 Where Patterns Are Implemented
- **State Pattern:** `src/patterns/state/` (integrated into `src/services/ideaService.ts`, `src/services/scriptService.ts`, `src/services/publishingService.ts`, and `src/app/api/ideas/[id]/transition/route.ts`).
- **Observer Pattern:** `src/patterns/observer/` (integrated into `src/services/ideaService.ts`, `src/services/publishingService.ts`, and `src/services/dashboardService.ts`).
