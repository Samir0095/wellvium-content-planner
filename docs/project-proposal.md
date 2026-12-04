# Project Proposal — Wellvium Content Planner

**Project Title:** Design and Development of a Personal Content Planning and Performance Tracking System for Wellvium  
**Course:** Software Engineering Sessional  
**Process Model:** Waterfall Model  
**Date:** 2026-12-04  

---

## 1. Project Overview

**Wellvium Content Planner** is a dedicated, single-user local web application designed to manage the end-to-end short-form video production workflow for **Wellvium**, an English-language health and wellness content brand targeting audiences in the USA, UK, Canada, and Australia.

The brand produces short-form educational videos across five core pillars:
1. Brain Health & Psychology
2. Human Body & Health Facts
3. Sleep & Recovery
4. Nutrition & Fitness
5. Healthy Habits & Lifestyle

Videos are published across four short-form platforms: **YouTube Shorts**, **Facebook Reels**, **Instagram Reels**, and **TikTok**. Wellvium Content Planner unifies idea capture, script authoring, multi-platform scheduling, manual performance analytics, lifecycle state control, and in-app reminders inside one cohesive local system.

---

## 2. Problem Statement

Managing short-form video production across multiple platforms using disconnected tools (notes apps for ideas, text documents for scripts, calendars for schedules, and spreadsheets for metrics) introduces several operational problems:

- **Fragmented Workflow:** Content ideas, scripts, and publishing statuses are scattered, making it hard to know which videos are ready for production or publication.
- **Missing Lifecycle Enforcement:** Without structured state transitions, half-finished ideas or unscripted concepts can accidentally be treated as ready for publishing.
- **Manual Multi-Platform Tracking Errors:** One video is often published on up to four platforms on different schedules; tracking platform-specific links and results in unstructured spreadsheets causes omissions and stale data.
- **Lack of Cross-Platform Performance Visibility:** Comparing engagement rates across YouTube Shorts, Facebook Reels, Instagram Reels, and TikTok requires manual calculations and lacks a unified dashboard.

---

## 3. Motivation

Beyond solving a real solo-creator workflow bottleneck for Wellvium, this project serves as a practical vehicle to apply core Software Engineering principles in a disciplined, end-to-end manner:
- Enforcing the **Waterfall SDLC** from documented requirements and design through implementation, testing, and SQA.
- Implementing a deliberate **Model-View-Controller (MVC)** separation in a modern TypeScript/Next.js stack.
- Applying **State** and **Observer** design patterns where they solve genuine domain problems rather than existing as toy examples.
- Producing verifiable **unit, integration, component, end-to-end, black-box, and white-box** test evidence alongside Requirements Traceability.

---

## 4. Objectives

1. **Centralize Content Ideas:** Store, categorize, prioritize, search, and filter all video ideas in one structured repository.
2. **Streamline Script Management:** Associate narration and scene-by-scene visual instructions with each idea, complete with word count and configurable words-per-minute (WPM) duration estimates.
3. **Track Multi-Platform Publishing:** Schedule and record separate publication entries per platform (`YouTube Shorts`, `Facebook Reels`, `Instagram Reels`, `TikTok`) with actual publish dates and live URLs.
4. **Evaluate Video Performance:** Manually record views, likes, comments, and shares per platform publication, compute engagement rates safely, visualize platform comparisons, and rank top-performing videos.
5. **Enforce Content Lifecycle & Reminders:** Govern production stages via the State Pattern (`IDEA` → `SCRIPTED` → `READY_FOR_PUBLISHING` → `PUBLISHED`) and surface in-app reminders via the Observer Pattern.
6. **Provide an Actionable Dashboard:** Present key counts, recent activity, upcoming schedule, notifications, and a concise performance summary in a clean UI.

---

## 5. Project Scope

### 5.1 In-Scope Modules (Strictly Four Primary Modules)
1. **Module 1 — Content Idea Management:** Create, edit, delete (with confirmation), categorize (5 fixed pillars), prioritize (`Low`, `Medium`, `High`), search by title, and filter by category and lifecycle status.
2. **Module 2 — Script Management:** Create/edit scripts linked 1-to-1 with content ideas, manage narration and scene-by-scene visual cues, compute word count and estimated duration with configurable WPM.
3. **Module 3 — Publishing Tracker:** Schedule publications across one or more of the 4 supported platforms (stored as separate DB records per platform), edit schedules, mark as published with actual date and video URL, and view upcoming vs. published lists.
4. **Module 4 — Performance Tracker:** Manually record views, likes, comments, and shares; compute Engagement Rate `((Likes + Comments + Shares) / Views) * 100` (with zero-view guard); compare platforms via Recharts; identify top-performing videos; filter by platform and date range.
5. **Supporting Cross-Cutting Capabilities:** Executive Dashboard, State Pattern lifecycle management, and local Observer Pattern in-app notifications.

### 5.2 Out-of-Scope (Strict Exclusions)
- Multi-user accounts, authentication, login/registration, or role-based access control.
- Team collaboration, comments, or workspace sharing.
- AI script generation, AI topic generation, or AI recommendations.
- External social media API integrations or automated publishing.
- Email, SMS, or external push notification services.
- Subscription, billing, or payment modules.
- Unnecessary microservices or additional design patterns beyond State and Observer.

---

## 6. Limitations

- **Single-User Local Execution:** Built solely for one operator (the Wellvium owner) running locally; concurrent multi-user access is unsupported.
- **Manual Analytics Entry:** Performance metrics rely on manual user entry and reflect values as of the last update rather than real-time platform sync.
- **Manual Publishing Action:** Scheduling tracks intended and actual publish dates inside the planner, while actual video uploads are performed manually on each social platform.

---

## 7. Feasibility Study

| Dimension | Assessment | Justification |
| :--- | :--- | :--- |
| **Technical Feasibility** | **High** | Built on mature, well-supported local technologies: Next.js (App Router), React, TypeScript, Tailwind CSS, DaisyUI, Prisma ORM, SQLite, Recharts, Vitest, and Playwright. No external APIs or paid cloud infrastructure required. |
| **Operational Feasibility** | **High** | Single-user interface mirrors the creator's natural linear workflow (Idea → Script → Schedule → Metrics), requiring minimal training and zero server administration. |
| **Economic Feasibility** | **High** | 100% free and open-source stack running locally on developer hardware (`$0` hosting/API cost). |
| **Schedule Feasibility** | **High** | Scope is strictly bounded to four core modules, five database entities, and two design patterns, making sequential Waterfall completion realistic within a semester sessional timeline. |

---

## 8. Stakeholders

| Stakeholder | Role | Interest / Responsibility |
| :--- | :--- | :--- |
| **Wellvium Owner** | Primary End User & Product Owner | Uses all four modules daily to plan ideas, write scripts, track publishing schedules, and analyze content performance. |
| **Course Instructor / Evaluators** | Academic Reviewers | Evaluate adherence to SDLC (Waterfall), SRS clarity, MVC separation, State & Observer patterns, testing rigor, SQA traceability, and live application quality. |
| **Developer / Engineer** | System Architect, Developer & QA | Executes all Waterfall phases, maintains documentation and evidence, writes tests, and ensures scope discipline. |
