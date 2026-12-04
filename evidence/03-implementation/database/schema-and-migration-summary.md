# Database Implementation Evidence — Prisma & SQLite

- **Schema File:** `prisma/schema.prisma`
- **Initial Migration:** `prisma/migrations/20261204044854_init/migration.sql`
- **Database Engine:** SQLite (`prisma/dev.db` for local usage; isolated `prisma/test.db` and `prisma/e2e.db` for automated tests)
- **Seed Script:** `prisma/seed.ts` (`npm.cmd run db:seed`)

## Verified Constraints & Relationships
1. `ContentIdea (1) ── (0..1) Script` enforced via `Script.contentIdeaId @unique` and `ON DELETE CASCADE`.
2. `ContentIdea (1) ── (0..*) Publication` enforced via `Publication.contentIdeaId` FK and `@@unique([contentIdeaId, platform])` so each platform (`YouTube Shorts`, `Facebook Reels`, `Instagram Reels`, `TikTok`) is stored as its own normalized record.
3. `Publication (1) ── (0..*) PerformanceMetric` enforced via `PerformanceMetric.publicationId` FK and `ON DELETE CASCADE`.
4. `Notification` linked via nullable FKs to `ContentIdea` and `Publication`, with `dedupeKey @unique` preventing duplicate deadline reminders.
