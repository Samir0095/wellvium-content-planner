# Use Case Specification — Wellvium Content Planner

**Version:** 1.0  
**Date:** 2026-12-04  
**Primary Actor:** Wellvium Owner (Single User)  

---

## 1. Actors

| Actor | Type | Description |
| :--- | :--- | :--- |
| **Wellvium Owner** | Primary Actor (Human) | The sole content creator managing Wellvium's short-form video pipeline from idea to performance analysis. |
| **Dashboard Deadline Evaluator** | Internal Trigger (Observer Event Source) | Evaluates upcoming `Publication` deadlines whenever the dashboard loads or refreshes, triggering Observer notifications without external services. |

---

## 2. Use Case Diagram

```mermaid
flowchart LR
    Owner(["Wellvium Owner"])

    subgraph WCP["Wellvium Content Planner System"]
        UC1(["UC-01: View Dashboard & Notifications"])
        UC2(["UC-02: Create & Manage Content Ideas"])
        UC3(["UC-03: Search & Filter Ideas"])
        UC4(["UC-04: Transition Content Lifecycle State"])
        UC5(["UC-05: Author & Edit Video Script"])
        UC6(["UC-06: Configure WPM & Estimate Duration"])
        UC7(["UC-07: Schedule Multi-Platform Publication"])
        UC8(["UC-08: Mark Publication as Published & Log URL"])
        UC9(["UC-09: Record Manual Performance Metrics"])
        UC10(["UC-10: Analyze Platform & Top-Video Charts"])
        UC11(["UC-11: Manage Publishing Goals & Pillar Balance"])
    end

    Owner --> UC1
    Owner --> UC2
    Owner --> UC3
    Owner --> UC4
    Owner --> UC5
    Owner --> UC6
    Owner --> UC7
    Owner --> UC8
    Owner --> UC9
    Owner --> UC10
    Owner --> UC11

    UC5 -.->|"&lt;&lt;include&gt;&gt;"| UC6
    UC5 -.->|"&lt;&lt;extend&gt;&gt; (IDEA → SCRIPTED)"| UC4
    UC8 -.->|"&lt;&lt;extend&gt;&gt; (→ PUBLISHED)"| UC4
```

---

## 3. Detailed Use Case Descriptions

### UC-01: View Dashboard & In-App Notifications
- **Actor:** Wellvium Owner
- **Mapped Requirements:** FR-23, FR-24, FR-25
- **Preconditions:** Application is running locally with SQLite initialized.
- **Main Flow:**
  1. Owner navigates to `/dashboard`.
  2. System fetches counts (total ideas, scripts created, upcoming publications, published videos), recent activity, upcoming schedule, and performance summary.
  3. System evaluates upcoming publication deadlines and triggers Observer notification creation if an unnotified deadline falls within the reminder window.
  4. Owner views unread notifications and marks notifications as read.
- **Alternative Flow:** No ideas or publications exist yet → System displays clean empty-state prompts linking to Content Ideas.
- **Postconditions:** Dashboard displays current metrics; deadline evaluation leaves no duplicate reminder notifications.

---

### UC-02: Create, Edit, and Delete Content Ideas
- **Actor:** Wellvium Owner
- **Mapped Requirements:** FR-01, FR-02, FR-03, FR-04, FR-05
- **Preconditions:** Owner is on `/ideas`.
- **Main Flow (Create):**
  1. Owner clicks **New Idea** and enters Title, Description/Notes, Category (one of 5 Wellvium pillars), and Priority (`Low`, `Medium`, `High`).
  2. System validates input and saves the `ContentIdea` with status `IDEA`.
  3. System confirms creation and refreshes the list.
- **Alternative Flow (Edit):** Owner selects an existing idea, modifies fields, and saves changes.
- **Alternative Flow (Delete):** Owner clicks **Delete**, confirms in a confirmation modal, and system deletes the record cleanly.
- **Exception Flow:** Empty title or invalid category/priority → System displays inline validation error and aborts save.

---

### UC-03: Search and Filter Content Ideas
- **Actor:** Wellvium Owner
- **Mapped Requirements:** FR-06
- **Preconditions:** Owner is on `/ideas`.
- **Main Flow:**
  1. Owner enters keywords in the title search box and/or selects a Category and Status filter.
  2. System queries matching `ContentIdea` records and updates the view.
- **Alternative Flow:** No matching ideas → System renders an informative empty search state with a **Clear Filters** action.

---

### UC-04: Transition Content Lifecycle State
- **Actor:** Wellvium Owner
- **Mapped Requirements:** FR-07, FR-08, FR-24
- **Preconditions:** A `ContentIdea` exists in one of the four lifecycle states.
- **Main Flow:**
  1. Owner requests advancing an idea to the next valid state (`IDEA` → `SCRIPTED` → `READY_FOR_PUBLISHING` → `PUBLISHED`).
  2. State Pattern context delegates the transition to the current concrete State object.
  3. System updates the persisted status and dispatches a status-change event via the Observer Pattern.
  4. Observer creates a local in-app notification recording the transition.
- **Exception Flow:** Requesting an invalid transition (e.g., `IDEA` → `PUBLISHED` or `PUBLISHED` → `SCRIPTED`) → State object throws a transition error; controller returns HTTP 400 and UI shows the reason.

---

### UC-05 & UC-06: Author/Edit Video Script & Estimate Duration
- **Actor:** Wellvium Owner
- **Mapped Requirements:** FR-09, FR-10, FR-11, FR-12, FR-13
- **Preconditions:** At least one `ContentIdea` exists.
- **Main Flow:**
  1. Owner opens `/scripts`, chooses an associated `ContentIdea`, and enters Video Title, Narration Content, and Scene-by-Scene Visual Instructions.
  2. While typing, the UI computes live word count and estimated duration (`wordCount / wpm * 60` seconds) using the owner's configured WPM (default `140`).
  3. Owner saves the script.
  4. System persists the `Script` linked to `contentIdeaId` and updates `updatedAt`. If the idea was in `IDEA` state, it transitions cleanly to `SCRIPTED`.
- **Exception Flow:** Missing narration or invalid WPM (`<= 0`) → System displays validation feedback.

---

### UC-07: Schedule Multi-Platform Publication
- **Actor:** Wellvium Owner
- **Mapped Requirements:** FR-14, FR-15, FR-16, FR-17
- **Preconditions:** Content idea exists (typically `SCRIPTED` or `READY_FOR_PUBLISHING`).
- **Main Flow:**
  1. Owner navigates to `/publishing` and selects a `ContentIdea`, one or more platforms (`YouTube Shorts`, `Facebook Reels`, `Instagram Reels`, `TikTok`), and a scheduled date/time.
  2. System creates **one distinct `Publication` record per selected platform** with status `SCHEDULED`.
  3. Owner views upcoming publications and can edit scheduled timestamps.
- **Exception Flow:** No platform selected or invalid date → System rejects submission with clear validation feedback.

---

### UC-08: Mark Publication as Published & Log Video URL
- **Actor:** Wellvium Owner
- **Mapped Requirements:** FR-16, FR-18, FR-07, FR-24
- **Preconditions:** A `SCHEDULED` publication record exists.
- **Main Flow:**
  1. Owner clicks **Mark Published** on a publication record, confirms/enters actual publication date (`publishedAt`) and video URL (`publishedUrl`).
  2. System validates URL format and date, updates the `Publication` status to `PUBLISHED`, and transitions the parent `ContentIdea` toward `PUBLISHED` if eligible via the State Pattern.
  3. Observer logs a publication/status notification.
- **Exception Flow:** Malformed URL → System displays validation error and retains `SCHEDULED` status.

---

### UC-09: Record Manual Performance Metrics
- **Actor:** Wellvium Owner
- **Mapped Requirements:** FR-19, FR-20
- **Preconditions:** At least one `PUBLISHED` `Publication` record exists.
- **Main Flow:**
  1. Owner opens `/analytics`, selects a published platform record, and manually enters `views`, `likes`, `comments`, and `shares`.
  2. System validates non-negative integers and saves a `PerformanceMetric` entry (clearly badged as **Manual Entry**).
  3. System computes Engagement Rate `((likes + comments + shares) / views) * 100` (returning `0` if `views === 0`).
- **Exception Flow:** Negative count or non-numeric input → System blocks submission with inline error.

---

### UC-10: Analyze Platform Comparisons & Top-Performing Videos
- **Actor:** Wellvium Owner
- **Mapped Requirements:** FR-20, FR-21, FR-22
- **Preconditions:** Owner is on `/analytics`.
- **Main Flow:**
  1. Owner filters analytics by Platform (`All` or specific platform) and optional Start/End Date range.
  2. System aggregates metrics by platform and ranks top-performing videos.
  3. UI renders Recharts bar/comparison charts and top-video table with explicit "Manually Entered Metrics" indicator.
- **Alternative Flow:** Date range with zero records → System displays clean empty analytics state.

---

### UC-11: Manage Publishing Goals & Track Pillar Balance
- **Actor:** Wellvium Owner
- **Mapped Requirements:** FR-26, FR-27, FR-28, FR-29
- **Preconditions:** Owner is on `/goals`.
- **Main Flow:**
  1. Owner creates a publishing goal with `title`, `category` (`ALL` or one of 5 pillars), `platform` (`ALL` or one of 4 platforms), `targetCount`, and `[periodStart, periodEnd]`.
  2. System counts matching `PUBLISHED` publications in `[periodStart, periodEnd]`, computes progress %, and renders each goal card alongside the 5-pillar balance breakdown.
  3. When `currentCount >= targetCount`, system emits `GOAL_ACHIEVED` via Observer + Factory Method (once per goal via `dedupeKey`).
- **Exception Flow:** `targetCount <= 0` or `periodStart > periodEnd` → System rejects with validation error.
