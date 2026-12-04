# Design Patterns Documentation — Wellvium Content Planner

**Version:** 2.0  
**Date:** 2026-12-04  
**Implemented Patterns:** Three GoF Patterns across Two Categories (**State** [Behavioral], **Observer** [Behavioral], **Factory Method** [Creational])  

---

## 1. Design Pattern Selection Policy

Wellvium Content Planner implements **three** GoF design patterns spanning **two categories** (**Behavioral** and **Creational**) to satisfy both domain modularity and the CSE 3206 course requirement:
1. **State Pattern (Behavioral):** Manages strict `ContentIdea` lifecycle transitions.
2. **Observer Pattern (Behavioral):** Decouples domain events from in-app notification persistence.
3. **Factory Method Pattern (Creational):** Encapsulates creation of event-specific `Notification` payloads (`STATUS_CHANGED`, `PUBLICATION_PUBLISHED`, `DEADLINE_APPROACHING`, `GOAL_ACHIEVED`).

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

### 2.6 Alternative Rejected (State Pattern)
- **Rejected Alternative:** Storing `status` as a plain string/enum and enforcing transitions with a single centralized `switch (currentStatus)` helper function or scattered `if/else` guards inside controllers.
- **Why Rejected:** A monolithic `switch` mixes all state rules into one function that grows harder to test and audit, violates the Open/Closed Principle when adding a new state or state-specific metadata (such as `getAllowedTransitions()`), and risks duplicate transition checks across UI and API layers.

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

### 3.5 Alternative Rejected (Observer Pattern)
- **Rejected Alternative:** Direct procedural calls to `notificationModel.create(...)` embedded directly inside `IdeaService`, `PublishingService`, `GoalService`, and `DashboardService` (or client-side polling endpoints).
- **Why Rejected:** Hardcoding notification persistence inside business services tightly couples core CRUD logic to notification formatting and `dedupeKey` suppression rules, forcing service unit tests to set up notification assertions even when testing unrelated workflows.

### 3.6 Where Patterns Are Implemented
- **State Pattern:** `src/patterns/state/` (integrated into `src/services/ideaService.ts`, `src/services/scriptService.ts`, `src/services/publishingService.ts`, and `src/app/api/ideas/[id]/transition/route.ts`).
- **Observer Pattern:** `src/patterns/observer/` (integrated into `src/services/ideaService.ts`, `src/services/publishingService.ts`, `src/services/goalService.ts`, and `src/services/dashboardService.ts`).
- **Factory Method Pattern:** `src/patterns/factory/` (integrated into `src/patterns/observer/InAppNotificationObserver.ts`).

---

## 4. Factory Method Pattern (Creational) — Event-Specific Notification Creation

### 4.1 Problem Being Solved
As the application grows across five modules, `InAppNotificationObserver` must construct different `Notification` payloads (`title`, `message`, `dedupeKey`, `contentIdeaId`, `publicationId`) for four distinct domain events: `STATUS_CHANGED`, `PUBLICATION_PUBLISHED`, `DEADLINE_APPROACHING`, and `GOAL_ACHIEVED`.

Keeping `switch (event.type)` formatting and deduplication-key assembly directly inside `InAppNotificationObserver.update()` violates Single Responsibility by mixing **event subscription/persistence** with **notification payload construction**.

### 4.2 Why the Factory Method Pattern Is Appropriate
- **Decoupled Instantiation:** `NotificationCreator` defines the factory contract (`createNotificationPayload(event)`), while each concrete creator encapsulates the formatting and deduplication rules for one domain event type.
- **Extensibility:** Adding a 5th module event (`GOAL_ACHIEVED`) requires adding one new concrete `NotificationCreator` subclass and registering it—without rewriting existing creators or observer persistence logic.

### 4.3 Participating Classes & Interfaces

| Participant | File | Responsibility |
| :--- | :--- | :--- |
| **`NotificationCreator` (Creator Base)** | `src/patterns/factory/NotificationCreator.ts` | Abstract class declaring `createPayload(event): CreateNotificationInput`. |
| **`StatusChangedNotificationCreator`** | `src/patterns/factory/creators/StatusChangedNotificationCreator.ts` | Builds lifecycle transition notification payloads. |
| **`PublicationPublishedNotificationCreator`** | `src/patterns/factory/creators/PublicationPublishedNotificationCreator.ts` | Builds published-video notification payloads. |
| **`DeadlineApproachingNotificationCreator`** | `src/patterns/factory/creators/DeadlineApproachingNotificationCreator.ts` | Builds 48h deadline reminder payloads with daily `dedupeKey`. |
| **`GoalAchievedNotificationCreator`** | `src/patterns/factory/creators/GoalAchievedNotificationCreator.ts` | Builds goal-milestone achievement payloads with `goal:<id>` `dedupeKey`. |
| **`NotificationFactory` (Factory Selector)** | `src/patterns/factory/NotificationFactory.ts` | Maps `event.type` to the matching concrete `NotificationCreator` and invokes `createPayload(event)`. |

### 4.4 UML Class Representation

```mermaid
classDiagram
    class InAppNotificationObserver {
        +update(event: DomainEvent) Promise~void~
    }

    class NotificationFactory {
        +getCreator(eventType: DomainEventType) NotificationCreator
        +buildPayload(event: DomainEvent) CreateNotificationInput
    }

    class NotificationCreator {
        <<abstract>>
        +createPayload(event: DomainEvent)* CreateNotificationInput
    }

    class StatusChangedNotificationCreator {
        +createPayload(event: DomainEvent) CreateNotificationInput
    }
    class PublicationPublishedNotificationCreator {
        +createPayload(event: DomainEvent) CreateNotificationInput
    }
    class DeadlineApproachingNotificationCreator {
        +createPayload(event: DomainEvent) CreateNotificationInput
    }
    class GoalAchievedNotificationCreator {
        +createPayload(event: DomainEvent) CreateNotificationInput
    }

    InAppNotificationObserver --> NotificationFactory : delegates creation
    NotificationFactory --> NotificationCreator : selects
    StatusChangedNotificationCreator --|> NotificationCreator
    PublicationPublishedNotificationCreator --|> NotificationCreator
    DeadlineApproachingNotificationCreator --|> NotificationCreator
    GoalAchievedNotificationCreator --|> NotificationCreator
```

### 4.5 Alternative Rejected (Factory Method Pattern)
- **Rejected Alternative:** An inline `switch (event.type)` block inside `InAppNotificationObserver.update()` (or a **Singleton** global notification manager).
- **Why Rejected:** An inline `switch` forces the Observer class to own all message templates, `dedupeKey` conventions, and formatting edge cases for every future module, reducing unit testability. A Singleton was rejected because global mutable state complicates parallel/mocked unit testing, whereas stateless Factory Method creators are trivially testable in isolation.
