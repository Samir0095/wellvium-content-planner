# User Manual — Wellvium Content Planner

**Version:** 1.0  
**Date:** 2026-12-04  

---

## 1. Prerequisites

- **Node.js** v20.x or v22.x (verified on `v22.12.0`)
- **npm** v10.x (on Windows PowerShell, use `npm.cmd` and `npx.cmd` if `.ps1` script execution is restricted)
- **Git** (for version control)

---

## 2. Installation & Local Setup

1. Clone or open the project directory:
   ```bash
   cd "wellvium-content-planner"
   ```
2. Install dependencies:
   ```bash
   npm.cmd install
   ```
3. Ensure `.env` exists at the project root with the local SQLite connection string:
   ```env
   DATABASE_URL="file:./dev.db"
   ```
4. Apply Prisma database migrations and generate Prisma Client:
   ```bash
   npx.cmd prisma migrate dev
   ```
5. (Optional) Populate realistic Wellvium sample data:
   ```bash
   npm.cmd run db:seed
   ```
6. Start the local development server:
   ```bash
   npm.cmd run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser (automatically redirects to `/dashboard`).

---

## 3. Using Each Module

### 3.1 Dashboard (`/dashboard`)
- View summary counts for **Total Content Ideas**, **Scripts Created**, **Upcoming Publications**, and **Published Videos**.
- Review **In-App Notifications** generated automatically by the **Observer Pattern** whenever content transitions lifecycle state, gets published, or has a publication deadline within 48 hours.
- Click **Refresh & Check Deadlines** to re-evaluate approaching deadlines (duplicate alerts for the same publication day are suppressed automatically).
- Click the checkmark button on any notification or **Mark all read** to clear unread indicators.

### 3.2 Module 1 — Content Idea Management (`/ideas`)
- Click **New Idea** to create an idea with Title, Category (one of 5 Wellvium pillars), Priority (`LOW`, `MEDIUM`, `HIGH`), and Description/Notes. New ideas start in the `IDEA` state.
- Use the search bar and Category/Status dropdowns to locate ideas quickly.
- Use the **Edit** (pencil) button to update details or the **Delete** (trash) button to remove an idea after confirming in the modal.
- Advance ideas sequentially through the **State Pattern** lifecycle buttons (`IDEA` → `SCRIPTED` → `READY_FOR_PUBLISHING` → `PUBLISHED`).

### 3.3 Module 2 — Script Management (`/scripts`)
- Select any content idea from the left list or dropdown.
- Enter **Video Title**, **Video Narration**, **Scene-by-Scene Visual Instructions**, and your **Speaking Pace (WPM)** (default `140`).
- Word count and estimated narration duration (`mm:ss`) update live as you type.
- Saving a new script for an idea currently in `IDEA` state automatically transitions that idea to `SCRIPTED`.

### 3.4 Module 3 — Publishing Tracker (`/publishing`)
- Click **Schedule Video**, choose a content idea, check one or more target platforms (`YouTube Shorts`, `Facebook Reels`, `Instagram Reels`, `TikTok`), and pick a scheduled date and time. Each platform is saved as an independent database record.
- Switch between **All Records**, **Upcoming**, and **Published** tabs.
- Click the **Edit** icon on scheduled items to adjust dates, or **Mark Published** to record the actual publication timestamp and live video URL.

### 3.5 Module 4 — Performance Analytics (`/analytics`)
- All metrics in this module are **Manually Entered** (no external social APIs are connected).
- Click **Log Manual Metrics**, choose a published platform record, and enter `Views`, `Likes`, `Comments`, and `Shares`.
- Engagement Rate is computed automatically via `((Likes + Comments + Shares) / Views) × 100` (returning `0.00%` safely when Views = `0`).
- Filter charts and the **Top-Performing Videos** table by platform and date range.

### 3.6 Module 5 — Publishing Goals & Pillar Balance (`/goals`)
- Click **New Goal** to define a publishing target across all pillars or a specific Wellvium category and platform within a date range.
- Monitor real-time completion progress bars computed from `PUBLISHED` records, and inspect the **Wellvium Five-Pillar Content Balance** table.
- Achieving a target automatically emits a deduplicated `GOAL_ACHIEVED` in-app notification via the Observer and Factory Method patterns.

---

## 4. Running Automated Tests & Quality Checks

| Check | Command | Purpose |
| :--- | :--- | :--- |
| TypeScript Check | `npm.cmd run typecheck` | Verifies strict TypeScript compilation (`tsc --noEmit`). |
| ESLint | `npm.cmd run lint` | Checks Next.js & TypeScript lint rules. |
| Unit, Integration & Component Tests | `npm.cmd test` | Runs Vitest across patterns, services, DB integration, and React Testing Library. |
| Coverage Report | `npm.cmd run test:coverage` | Runs Vitest with V8 code coverage reporting. |
| End-to-End Browser Tests | `npm.cmd run test:e2e` | Runs Playwright Chromium tests against an isolated `prisma/e2e.db`. |
| Production Build | `npm.cmd run build` | Compiles production Next.js bundle. |
