# Test Cases — Wellvium Content Planner

**Version:** 1.0  
**Date:** 2026-12-04  
**Status:** Pre-Execution Baseline (Designed in Phase 2; Actual Outputs and Pass/Fail statuses will be recorded only after real test execution in Phase 4).

---

## 1. Black-Box Test Cases (Functional, Equivalence Partitioning & Boundary Values)

| Test ID | Req ID | Level / Type | Description | Preconditions | Input | Expected Output | Actual Output | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | FR-01, FR-02, FR-03 | Black-Box / Integration | Create a valid content idea | Clean DB | `title: "Morning Sunlight & Cortisol"`, `category: "Sleep & Recovery"`, `priority: "HIGH"`, `description: "60s explainer"` | HTTP 201; idea created with `status = "IDEA"` and valid `id` & `createdAt` | *Pending Execution* | *Pending* |
| **TC-02** | FR-01, FR-02 | Black-Box / Integration | Reject idea with empty title or invalid category | Clean DB | `title: "   "`, `category: "Crypto News"`, `priority: "HIGH"` | HTTP 400 validation error; no DB row created | *Pending Execution* | *Pending* |
| **TC-03** | FR-04, FR-05 | Black-Box / Component & E2E | Edit idea and delete idea with confirmation | Idea exists in `/ideas` | Edit title to `"Circadian Rhythm Fix"`; then click Delete & confirm modal | Updated title persists; after delete confirmation, idea is removed from list & DB | *Pending Execution* | *Pending* |
| **TC-04** | FR-06 | Black-Box / Integration | Search ideas by title and filter by category & status | Multiple ideas exist across categories/statuses | `search: "Sleep"`, `category: "Sleep & Recovery"`, `status: "IDEA"` | Returns only ideas matching all active filters | *Pending Execution* | *Pending* |
| **TC-05** | FR-09, FR-10, FR-13 | Black-Box / Integration | Create script linked to an `IDEA` | Idea #1 exists with `status = "IDEA"` | `contentIdeaId: 1`, `videoTitle: "Fix Sleep"`, `content: "Ten words here..."`, `visualInstructions: "Scene 1: Sunrise"`, `wpmAssumption: 140` | HTTP 201; Script saved linked to Idea #1; Idea #1 transitions to `SCRIPTED` | *Pending Execution* | *Pending* |
| **TC-06** | FR-11, FR-12 | Black-Box / Unit & Component | Word count and WPM duration boundary check | Script editor open / service available | `content` with `140` words and `wpmAssumption = 140`; boundary `content = ""` | `140` words → `60s` (`01:00`); `0` words → `0s` (`00:00`) | *Pending Execution* | *Pending* |
| **TC-07** | FR-14, FR-15 | Black-Box / Integration | Schedule one video on 3 platforms | Idea #1 exists | `contentIdeaId: 1`, `platforms: ["YouTube Shorts", "Instagram Reels", "TikTok"]`, `scheduledAt: future ISO date` | HTTP 201; **3 distinct** `Publication` DB rows created with `status = "SCHEDULED"` | *Pending Execution* | *Pending* |
| **TC-08** | FR-17 | Black-Box / Integration | Reject publication with invalid/empty platform list or invalid date | Idea #1 exists | `platforms: []`, `scheduledAt: "not-a-date"` | HTTP 400 validation error; 0 rows inserted | *Pending Execution* | *Pending* |
| **TC-09** | FR-16, FR-18 | Black-Box / Integration | Mark scheduled publication as `PUBLISHED` with URL | Scheduled publication exists; Idea in `READY_FOR_PUBLISHING` | `status: "PUBLISHED"`, `publishedAt: now`, `publishedUrl: "https://youtube.com/shorts/abc123"` | HTTP 200; Publication becomes `PUBLISHED`, stores `publishedUrl` & `publishedAt`; Idea advances to `PUBLISHED` | *Pending Execution* | *Pending* |
| **TC-10** | FR-18 | Black-Box / Integration | Reject malformed `publishedUrl` when marking published | Scheduled publication exists | `status: "PUBLISHED"`, `publishedUrl: "not-a-valid-url"` | HTTP 400 validation error; status remains `SCHEDULED` | *Pending Execution* | *Pending* |
| **TC-11** | FR-19, FR-20 | Black-Box / Unit & Integration | Record manual performance metrics & verify formula | Published publication exists | `views: 1000`, `likes: 80`, `comments: 15`, `shares: 5` | Saved with `engagementRate = 10.0` (`((80+15+5)/1000)*100`) | *Pending Execution* | *Pending* |
| **TC-12** | FR-19 | Black-Box / Integration | Reject negative metric inputs | Published publication exists | `views: -10`, `likes: 5`, `comments: 0`, `shares: 0` | HTTP 400 validation error; metric rejected | *Pending Execution* | *Pending* |
| **TC-13** | FR-21, FR-22 | Black-Box / Integration | Filter analytics by platform and date range & rank top videos | Metrics exist across multiple platforms & dates | `platform: "YouTube Shorts"`, `from: "2026-12-01"`, `to: "2026-12-31"` | Returns filtered aggregates, platform comparison data, and top videos sorted by views/engagement | *Pending Execution* | *Pending* |
| **TC-14** | FR-23 | Black-Box / E2E | End-to-end creator workflow from Idea to Analytics | Clean seeded/empty E2E DB | Create Idea → Create Script → Advance to Ready → Schedule → Mark Published → Log Metrics → Verify Dashboard | All 4 modules and Dashboard counts update accurately in browser | *Pending Execution* | *Pending* |

---

## 2. White-Box Test Cases (Internal Branches, State Machine, Observer & Error Paths)

| Test ID | Req ID | Level / Type | Description | Preconditions | Input / Branch Exercised | Expected Output | Actual Output | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-15** | FR-07, FR-08 | White-Box / Unit | Valid linear transitions through all 4 State classes | `ContentStateContext` initialized at `IDEA` | `IDEA → SCRIPTED → READY_FOR_PUBLISHING → PUBLISHED` | Each concrete State (`IdeaState`, `ScriptedState`, `ReadyForPublishingState`, `PublishedState`) succeeds and updates context status | *Pending Execution* | *Pending* |
| **TC-16** | FR-08 | White-Box / Unit | Reject invalid forward skip (`IDEA → PUBLISHED`) | `ContentStateContext("IDEA")` | `transitionTo("PUBLISHED")` | Throws `InvalidStateTransitionError`; status remains `IDEA` | *Pending Execution* | *Pending* |
| **TC-17** | FR-08 | White-Box / Unit | Reject backward transition (`PUBLISHED → SCRIPTED`) | `ContentStateContext("PUBLISHED")` | `transitionTo("SCRIPTED")` | Throws `InvalidStateTransitionError`; status remains `PUBLISHED` | *Pending Execution* | *Pending* |
| **TC-18** | FR-08 | White-Box / Integration | Controller returns HTTP 400 on invalid transition API call | Idea in `IDEA` state | `PATCH /api/ideas/[id]/transition` with `{ targetStatus: "PUBLISHED" }` | HTTP 400 with descriptive JSON error; DB status unchanged | *Pending Execution* | *Pending* |
| **TC-19** | FR-20 | White-Box / Unit | Division-by-zero branch in `calculateEngagementRate` | Analytics calculation helper | `views = 0, likes = 5, comments = 2, shares = 1` | Zero-view guard branch triggers; returns `0` (never `NaN`/`Infinity`) | *Pending Execution* | *Pending* |
| **TC-20** | FR-12 | White-Box / Unit | WPM duration calculation branches (whitespace, non-positive WPM) | Script metrics helper | `"  hello   world  "` at `120` WPM; invalid `wpm = 0` | Trims extra whitespace (`2` words → `1s`); throws/guards on `wpm <= 0` | *Pending Execution* | *Pending* |
| **TC-21** | FR-24 | White-Box / Unit | Observer Subject subscribes, notifies, and unsubscribes observers | `ContentEventSubject` with spy observer | Emit `STATUS_CHANGED` → unsubscribe → emit again | Observer receives 1st event only; 2nd emit does not invoke unsubscribed observer | *Pending Execution* | *Pending* |
| **TC-22** | FR-25 | White-Box / Integration | Observer deadline notification & duplicate prevention | Scheduled publication due within 24h | Call `dashboardService.getDashboardData()` twice consecutively | 1st call creates 1 `DEADLINE_APPROACHING` notification with `dedupeKey`; 2nd call creates 0 duplicates | *Pending Execution* | *Pending* |
| **TC-23** | NFR-05 | White-Box / Integration | Foreign-key & unique constraint enforcement in SQLite | Clean test DB | Create Script with nonexistent `contentIdeaId = 9999`; or duplicate `(contentIdeaId, platform)` Publication | Database/Service rejects invalid FK reference and duplicate platform record cleanly | *Pending Execution* | *Pending* |
| **TC-24** | NFR-03 | White-Box / Integration | Delete non-existent idea / malformed JSON body error path | Clean test DB | `DELETE /api/ideas/99999` and `POST /api/ideas` with malformed JSON | Returns HTTP 404 / HTTP 400 cleanly without unhandled server exception | *Pending Execution* | *Pending* |
