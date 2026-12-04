# Code Review Checklist — Wellvium Content Planner

Reviewed across all four modules, Design Patterns, and MVC boundaries prior to final SQA sign-off:

- [x] **Scope & Course Alignment:** 5 functional modules (Content Ideas, Scripts, Publishing, Performance Analytics, Publishing Goals & Pillar Balance) plus Dashboard and 3 GoF patterns across 2 categories (`State`, `Observer`, `Factory Method`). No multi-user auth, AI generation, external social APIs, email/SMS, or payment systems exist.
- [x] **MVC Separation:**
  - Views (`src/app/**/page.tsx`, `src/components/**`) contain zero Prisma imports and perform no direct DB queries.
  - Controllers (`src/controllers/**`, `src/app/api/**/route.ts`) handle HTTP parsing/validation/status codes and delegate business workflows to Services.
  - Services (`src/services/**`) and Patterns (`src/patterns/**`) encapsulate lifecycle rules, duration/engagement formulas, and notification dispatch.
  - Models (`src/models/**`, `prisma/schema.prisma`) encapsulate all Prisma ORM access and input validation.
- [x] **State Pattern Verification:** Lifecycle transitions strictly follow `IDEA` → `SCRIPTED` → `READY_FOR_PUBLISHING` → `PUBLISHED` via concrete State subclasses (`IdeaState`, `ScriptedState`, `ReadyForPublishingState`, `PublishedState`).
- [x] **Observer & Factory Method Verification:** Domain events (`STATUS_CHANGED`, `PUBLICATION_PUBLISHED`, `DEADLINE_APPROACHING`, `GOAL_ACHIEVED`) dispatch via `ContentEventSubject` to `InAppNotificationObserver`, which delegates payload instantiation to `NotificationFactory` (with `dedupeKey` protection).
- [x] **Static Quality Gates:** `tsc --noEmit` (0 errors) and `npm.cmd run lint` (0 ESLint warnings/errors).
