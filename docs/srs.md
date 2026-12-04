# Software Requirements Specification (SRS) — Wellvium Content Planner

**Version:** 1.0  
**Date:** 2026-12-04  
**Project:** Wellvium Content Planner  
**Process Model:** Waterfall  

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional, non-functional, interface, and constraint requirements for **Wellvium Content Planner**. It serves as the authoritative baseline for System Design, Implementation, Testing, and Software Quality Assurance (SQA).

### 1.2 Scope
Wellvium Content Planner is a single-user, local web application for managing short-form health and wellness video production for the **Wellvium** brand across four platforms (**YouTube Shorts**, **Facebook Reels**, **Instagram Reels**, **TikTok**). The system comprises **five primary functional modules**—Content Idea Management, Script Management, Publishing Tracker, Performance Tracker, and Publishing Goals & Pillar Balance—supported by an executive Dashboard, a State-Pattern production lifecycle, a Factory-Method notification creator, and an Observer-Pattern in-app notification system.

### 1.3 Definitions and Acronyms
- **SRS:** Software Requirements Specification
- **MVC:** Model-View-Controller
- **WPM:** Words Per Minute (used to estimate script narration duration)
- **Engagement Rate (%):** `((Likes + Comments + Shares) / Views) × 100` (defined as `0` when `Views = 0`)
- **FR / NFR:** Functional Requirement / Non-Functional Requirement

---

## 2. Overall Description

### 2.1 Product Perspective
Wellvium Content Planner is a standalone local full-stack TypeScript application using Next.js (App Router), React, Tailwind CSS, DaisyUI, Prisma ORM, SQLite, and Recharts. It requires no external cloud services, social media APIs, or paid subscriptions.

### 2.2 Product Functions Summary
1. Centralized Content Idea storage, categorization, prioritization, search, and filtering.
2. Script authoring linked to ideas, with scene-by-scene visual instructions, live word count, and configurable WPM duration estimation.
3. Multi-platform publication scheduling (one database record per platform), status updates, and published URL tracking.
4. Manual performance metric logging, safe engagement rate computation, cross-platform charts, top-video ranking, and date/platform filtering.
5. Lifecycle enforcement (`IDEA` → `SCRIPTED` → `READY_FOR_PUBLISHING` → `PUBLISHED`) and local in-app notifications.

### 2.3 User Characteristics
- **Primary User:** One operator (the **Wellvium owner**), comfortable with standard web dashboards, short-form video workflows, and manual metric entry.
- **Technical Skill Needed:** Basic browser usage once installed locally.

### 2.4 Operating Environment
- Local developer workstation (Windows/macOS/Linux) running Node.js (v20+), Next.js local server, SQLite file database, and a modern desktop/mobile web browser.

### 2.5 Design and Implementation Constraints
- Must follow deliberate **MVC** separation across Models, Services, Controllers (Next.js Route Handlers), and Views (React/Next.js UI).
- Must implement **three** GoF design patterns across **two categories**: **State Pattern** (Behavioral), **Observer Pattern** (Behavioral), and **Factory Method Pattern** (Creational).
- Must strictly exclude multi-user auth, AI generation/recommendations, external social APIs, email/SMS, and payments.

---

## 3. Functional Requirements

### 3.1 Module 1: Content Idea Management
| ID | Requirement Description |
| :--- | :--- |
| **FR-01** | The system shall allow the user to create a new content idea with a required `title`, optional `description` (notes), `category`, and `priority`, automatically assigning a unique ID, creation timestamp, and initial status `IDEA`. |
| **FR-02** | The system shall restrict `category` to the five Wellvium pillars: `Brain Health & Psychology`, `Human Body & Health Facts`, `Sleep & Recovery`, `Nutrition & Fitness`, and `Healthy Habits & Lifestyle`. |
| **FR-03** | The system shall restrict `priority` to `LOW`, `MEDIUM`, or `HIGH`. |
| **FR-04** | The system shall allow the user to edit an existing content idea's title, description, category, and priority. |
| **FR-05** | The system shall allow the user to delete a content idea only after explicit user confirmation, safely handling cascading or linked records according to database integrity rules. |
| **FR-06** | The system shall display all saved content ideas and support case-insensitive search by `title`, plus filtering by `category` and lifecycle `status`. |

### 3.2 Lifecycle State Management (State Pattern)
| ID | Requirement Description |
| :--- | :--- |
| **FR-07** | The system shall manage content production lifecycle exclusively through four states: `IDEA`, `SCRIPTED`, `READY_FOR_PUBLISHING`, and `PUBLISHED`, governed by the State Pattern. |
| **FR-08** | The system shall permit only valid forward transitions: `IDEA` → `SCRIPTED`, `SCRIPTED` → `READY_FOR_PUBLISHING`, and `READY_FOR_PUBLISHING` → `PUBLISHED`, rejecting invalid jumps (e.g., `IDEA` → `PUBLISHED`) or backward regressions (e.g., `PUBLISHED` → `SCRIPTED`) with a clear validation error. |

### 3.3 Module 2: Script Management
| ID | Requirement Description |
| :--- | :--- |
| **FR-09** | The system shall allow the user to create and save one script associated with a specific `ContentIdea` (`contentIdeaId`), storing `videoTitle`, `content` (narration), `visualInstructions` (scene-by-scene cues), and `updatedAt`. |
| **FR-10** | The system shall allow the user to retrieve and edit existing scripts and view scripts alongside their linked content idea. |
| **FR-11** | The system shall automatically calculate and display the script's narration word count in real time and on persistence. |
| **FR-12** | The system shall compute and display estimated narration duration (e.g., in seconds / `mm:ss`) from word count using a user-configurable Words-Per-Minute (WPM) setting (defaulting to a sensible speaking pace such as `140` WPM and bounded to valid positive integers). |
| **FR-13** | When a script is created for an idea currently in `IDEA` state, the system shall allow transitioning (or automatically transition via the State Pattern) the associated idea to `SCRIPTED`. |

### 3.4 Module 3: Publishing Tracker
| ID | Requirement Description |
| :--- | :--- |
| **FR-14** | The system shall allow the user to schedule a content idea for publication across one or multiple selected platforms (`YouTube Shorts`, `Facebook Reels`, `Instagram Reels`, `TikTok`) with a scheduled date and time (`scheduledAt`). |
| **FR-15** | The system shall store **each platform publication as a separate database record** in `Publication`, preventing multiple platforms from being packed into a single text field and enforcing uniqueness per `(contentIdeaId, platform)` or clean per-platform tracking. |
| **FR-16** | The system shall display separated or filterable views for **Upcoming Publications** (`SCHEDULED`) and **Published Content** (`PUBLISHED`), showing platform, scheduled/published timestamps, status, and URL. |
| **FR-17** | The system shall allow editing an existing publication schedule (date/time/platform/status) and validating date inputs. |
| **FR-18** | The system shall allow marking a publication record as `PUBLISHED`, recording the actual publication date (`publishedAt`) and validating/storing the published video `publishedUrl`, and transitioning eligible content lifecycle state to `PUBLISHED` via the State Pattern. |

### 3.5 Module 4: Performance Tracker
| ID | Requirement Description |
| :--- | :--- |
| **FR-19** | The system shall allow the user to manually record and update performance metrics (`views`, `likes`, `comments`, `shares`, `recordedAt`) linked to a specific `Publication` record, rejecting negative integers. |
| **FR-20** | The system shall calculate Engagement Rate using the exact formula `((likes + comments + shares) / views) * 100`, returning `0` safely when `views === 0` (no `NaN` or `Infinity`). |
| **FR-21** | The system shall display platform-by-platform performance comparisons using Recharts visualizations, identify top-performing videos (by views and engagement rate), and clearly label all metrics as **Manually Entered**. |
| **FR-22** | The system shall allow filtering analytics by `platform` and `date range` (start date and end date). |

### 3.6 Dashboard & In-App Notifications (Observer & Factory Method Patterns)
| ID | Requirement Description |
| :--- | :--- |
| **FR-23** | The system shall provide a Dashboard displaying summary cards for Total Content Ideas, Scripts Created, Upcoming Publications, and Published Videos, alongside Recent Content Activity, Upcoming Publishing Schedule, and a Simple Performance Summary. |
| **FR-24** | Using the Observer Pattern and Factory Method Pattern, the system shall construct and dispatch persistent local in-app notifications when content lifecycle status changes or goal milestones occur. |
| **FR-25** | Using the Observer Pattern, the system shall evaluate upcoming publishing deadlines (e.g., publications scheduled within the next 24–48 hours) upon dashboard load/refresh, generate in-app reminder notifications without creating duplicates for the same publication deadline window, and allow marking notifications as read. |

### 3.7 Module 5: Publishing Goals & Pillar Balance Tracker
| ID | Requirement Description |
| :--- | :--- |
| **FR-26** | The system shall allow the user to create, edit, and delete publishing goals specifying a `title`, optional `category` filter (one of the 5 Wellvium pillars or `ALL`), optional `platform` filter (one of the 4 platforms or `ALL`), `targetCount` (positive integer), `periodStart`, `periodEnd`, and optional `notes`. |
| **FR-27** | The system shall dynamically compute each goal's `currentCount`, `progressPercentage` (capped cleanly or calculated as `(currentCount / targetCount) * 100`), and `isAchieved` status by counting matching `PUBLISHED` publications within `[periodStart, periodEnd]`. |
| **FR-28** | The system shall display a **Wellvium Pillar Balance** breakdown showing idea counts and published video counts across all five content categories so the creator can spot under-served topics. |
| **FR-29** | When a goal reaches `currentCount >= targetCount`, the system shall emit a `GOAL_ACHIEVED` domain event via the Observer & Factory Method patterns (deduplicated via `dedupeKey`) so an in-app achievement notification is created once. |

---

## 4. Non-Functional Requirements

| ID | Category | Requirement Description |
| :--- | :--- | :--- |
| **NFR-01** | **Usability** | A single user shall be able to navigate across Dashboard, Content Ideas, Scripts, Publishing, Analytics, and Goals in 1 click via a consistent sidebar, with clear empty states, loading states, inline validation, and success/error feedback. |
| **NFR-02** | **Maintainability** | Code shall maintain deliberate MVC separation (`models/`, `services/`, `controllers/`, `patterns/`, `components/`, `app/`), strict TypeScript typing, modular functions, and clear documentation. |
| **NFR-03** | **Reliability** | Invalid state transitions, zero-view division, missing foreign keys, and malformed inputs shall be caught gracefully and return informative errors without crashing the UI or corrupting SQLite data. |
| **NFR-04** | **Performance** | Local CRUD, search/filter queries, and dashboard aggregations on typical single-user datasets (hundreds of ideas/publications) shall respond within `< 300 ms` locally. |
| **NFR-05** | **Data Integrity** | SQLite schema enforced via Prisma foreign keys and constraints shall guarantee referential integrity across `ContentIdea`, `Script`, `Publication`, `PerformanceMetric`, and `Notification`. |
| **NFR-06** | **Security** | Server-side controllers/validators shall sanitize and validate all request payloads (types, ranges, enums, URLs) and rely exclusively on parameterized Prisma queries to prevent injection or unsafe mutations. |
| **NFR-07** | **Portability** | The complete application, SQLite database, and test suites shall run locally using standard Node.js/npm commands with zero paid cloud services or external APIs. |

---

## 5. External Interface Requirements

### 5.1 User Interface
- Responsive SaaS-style layout: dark left sidebar (`Dashboard`, `Content Ideas`, `Scripts`, `Publishing`, `Analytics`, `Goals`) and light main workspace built with Tailwind CSS and DaisyUI.
- Every visible button, filter, search input, and modal must perform a genuine functional action.

### 5.2 Hardware / Software / Communication Interfaces
- **Database Interface:** Local SQLite file accessed strictly via Prisma ORM on the server side (`src/models/` / `src/lib/prisma.ts`).
- **External APIs:** None. No social media APIs, AI APIs, or external notification gateways are permitted.

---

## 6. System Constraints & Scope Exclusions

1. **Single-User Only:** No login, registration, roles, or multi-tenant isolation.
2. **Five-Module Architecture:** Ideas, Scripts, Publishing, Analytics, and Publishing Goals (plus Dashboard).
3. **No AI & No Auto-Publishing:** Zero AI topic/script generation, zero AI recommendations, zero automated uploads.
4. **Three Design Patterns Across Two Categories:** State (Behavioral), Observer (Behavioral), and Factory Method (Creational).

---

## 7. Acceptance Criteria

| Criterion ID | Linked Req(s) | Acceptance Condition |
| :--- | :--- | :--- |
| **AC-01** | FR-01..FR-06 | User can create, edit, confirm-delete, search by title, and filter ideas by all 5 categories and 4 statuses; invalid inputs show validation errors. |
| **AC-02** | FR-07..FR-08 | State transitions follow `IDEA` → `SCRIPTED` → `READY_FOR_PUBLISHING` → `PUBLISHED` strictly; skipping or reverting (e.g., `IDEA` → `PUBLISHED` or `PUBLISHED` → `SCRIPTED`) fails with HTTP 400 and clear message. |
| **AC-03** | FR-09..FR-13 | Creating/updating a script persists narration and visual instructions, updates live word count and WPM-based duration accurately, and links cleanly to its `ContentIdea`. |
| **AC-04** | FR-14..FR-18 | Selecting 3 platforms creates 3 distinct `Publication` DB rows; user can edit schedules, mark published with date & URL, and filter upcoming vs. published views. |
| **AC-05** | FR-19..FR-22 | Entering metrics computes `((Likes + Comments + Shares) / Views) * 100` accurately, returns `0` when `Views = 0`, updates platform comparison charts and top videos, and filters by platform & date range with explicit "Manually Entered" notice. |
| **AC-06** | FR-23..FR-25 | Dashboard displays accurate summary counts, recent activity, upcoming schedule, and Observer/Factory-generated status/deadline notifications without duplicate deadline alerts on repeated refreshes. |
| **AC-07** | NFR-01..NFR-07 | Vitest unit (with DB mocks), integration, React Testing Library component tests, and Playwright E2E workflows pass in CI and locally without critical defects. |
| **AC-08** | FR-26..FR-29 | User can create/edit/delete publishing goals, view live progress from matching `PUBLISHED` publications, inspect 5-pillar balance counts, and receive deduplicated goal-achievement notifications. |
