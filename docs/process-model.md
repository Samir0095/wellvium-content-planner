# Software Process Model — Wellvium Content Planner

**Selected Model:** Waterfall Model  
**Version:** 1.0  
**Date:** 2026-12-04  

---

## 1. Overview of the Waterfall Model

The **Waterfall Model** is a linear, sequential Software Development Life Cycle (SDLC) methodology in which software engineering activities progress downward through clearly defined phases. Each phase has explicit entry criteria, concrete deliverables, and a verification checkpoint before transitioning to the next phase:

```mermaid
flowchart TD
    P1["1. Requirement Analysis<br/>(Proposal, SRS, Use Cases)"] --> P2["2. System Design<br/>(MVC, ER/UML, Patterns, Wireframes)"]
    P2 --> P3["3. Implementation<br/>(Setup, DB, 4 Modules, State & Observer)"]
    P3 --> P4["4. Testing<br/>(Unit, Integration, Component, Playwright E2E, Black/White-Box)"]
    P4 --> P5["5. Deployment<br/>(Local Build, DB Migration, Seed & Run Verification)"]
    P5 --> P6["6. Maintenance<br/>(Defect Fixes, Regression Tests, Documentation Updates)"]
    P4 -. "Defect Fix / Design Correction<br/>(Documented in Defect & Dev Log)" .-> P3
```

---

## 2. Justification for Choosing the Waterfall Model

The Waterfall Model is an appropriate and defensible choice for **Wellvium Content Planner** for four primary reasons:

1. **Stable, Well-Defined Requirements:** The domain rules—five fixed content categories, three priority levels, four supported platforms, a four-state production lifecycle, an explicit engagement rate formula, and single-user operation—are completely known upfront with minimal requirement volatility.
2. **Strictly Bounded Scope:** The project is constrained to four cohesive functional modules without multi-user authentication, external APIs, or experimental AI features, eliminating the discovery ambiguity that normally favors Agile/Spiral models.
3. **Predictable Engineering Workflow:** A plan-driven sequential cadence ensures the database schema (5 normalized Prisma entities), MVC module boundaries, and State/Observer contracts are finalized and reviewed *before* coding begins, preventing costly structural rework.
4. **Academic & SQA Alignment:** University Software Engineering sessional evaluation emphasizes clear phase artifacts, early test planning, Requirements Traceability Matrices (RTM), and milestone evidence—all of which map cleanly to Waterfall phase gates.

---

## 3. Waterfall Phases & Deliverables

| Phase | Core Activities | Key Deliverables / Exit Criteria |
| :--- | :--- | :--- |
| **1. Requirement Analysis** | Elicit and formalize problem statement, user profile, functional requirements (`FR-*`), non-functional requirements (`NFR-*`), acceptance criteria, and use cases. | `docs/project-proposal.md`, `docs/srs.md`, `docs/process-model.md`, `docs/use-case.md`, Phase 1 evidence. |
| **2. System Design** | Define MVC layer responsibilities, normalized SQLite/Prisma ER schema, UML Class/Sequence/Activity diagrams, State & Observer pattern designs, UI wireframes, test plan, initial test cases, and SQA plan; perform Design Review. | `docs/system-design.md`, `docs/design-patterns.md`, `docs/test-plan.md`, `docs/test-cases.md` (pre-execution), `docs/sqa-plan.md`, Phase 2 evidence. |
| **3. Implementation** | Initialize Next.js + TypeScript + Tailwind + DaisyUI + Prisma; execute SQLite migrations & sample seed; build MVC Models, Services, Controllers, Views for all 4 modules + Dashboard; integrate State & Observer patterns. | Working codebase (`src/`, `prisma/`), milestone Git commits, `docs/development-log.md`, Phase 3 evidence. |
| **4. Testing** | Execute unit, integration, React Testing Library, and Playwright E2E tests; execute documented Black-Box and White-Box test cases; generate coverage reports; log and fix defects with regression verification. | Executed `docs/test-cases.md`, defect log, coverage & test reports in `evidence/04-testing/` and `evidence/05-quality-assurance/`. |
| **5. Deployment** | Verify clean local production build (`npm run build`), fresh database migration/seed workflow, and local startup via documented setup steps. | `docs/user-manual.md`, `README.md`, verified local run, Phase 6 final application screenshots. |
| **6. Maintenance** | Address post-verification bugs or usability refinements, execute regression suites, and keep all `/docs` and `/evidence` synchronized with actual code. | Updated `docs/development-log.md`, SQA defect resolution records, final Git tag/commit. |

---

## 4. Handling Defect Fixes and Design Corrections

While Waterfall progresses sequentially, testing in Phase 4 can uncover defects or subtle design gaps. To preserve engineering rigor without ignoring defects:
- Any defect discovered during Testing or Verification is logged with a unique ID (`DEF-XX`), severity, and root cause.
- Code or design fixes flow back cleanly to the affected artifacts (`src/`, `prisma/`, and/or `docs/system-design.md`), are recorded in `docs/development-log.md`, and trigger **regression testing** of affected test cases before closing the defect.

---

## 5. Advantages and Limitations in This Project

### Advantages
- **Strong Architectural Discipline:** Prevents premature coding and keeps MVC layers and database relationships consistent from day one.
- **Early Testability:** Test scenarios and acceptance criteria are planned during Requirement Analysis and System Design rather than improvised after coding.
- **Clear Progress Milestones:** Each phase yields reviewable documentation and Git commits.

### Limitations & Mitigations
- **Late Working Software Visibility:** In pure Waterfall, the UI appears only in Phase 3. *Mitigation:* Low-fidelity UI wireframes and explicit user-flow sequence/activity diagrams are created and reviewed in Phase 2 before writing frontend components.
- **Sensitivity to Requirement Omissions:** Missed edge cases (e.g., zero-view division or duplicate deadline alerts) can cause rework. *Mitigation:* A formal **Design Review** gate (Step 4) cross-checks all `FR`/`NFR` items against the ER schema and pattern designs prior to Phase 3.
