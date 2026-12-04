# Git & GitHub Workflow Guide (Branches, Merge Conflict & Pull Requests)

**Version:** 1.0  
**Date:** 2026-12-04  

---

## 1. Branch Naming Convention

All development on Wellvium Content Planner follows a consistent prefix convention:
- `main` — Stable, verified integration branch protected by `.github/workflows/ci.yml`.
- `feature/<short-kebab-name>` — Feature implementation branches:
  - `feature/factory-pattern-and-mocks` (Factory Method pattern + `vi.mock` service tests)
  - `feature/publishing-goals` (Module 5: Weekly Publishing Goals & Pillar Balance)
  - `feature/github-actions-ci` (GitHub Actions CI + cross-platform runner config)

---

## 2. Recorded Local Merge Conflict & Resolution

A genuine merge conflict occurred when merging `feature/github-actions-ci` into `main` after `feature/publishing-goals` had already modified `README.md` (Section 2: Technology Stack).  
See the exact captured terminal output and resolution steps in [merge-conflict-resolution.txt](file:///E:/3.2/My/Software%20Engineering/My%20Project/evidence/03-implementation/git-github/merge-conflict-resolution.txt).

---

## 3. Completing GitHub Pull Requests & CI Evidence (Manual GitHub Steps)

Because no GitHub remote repository URL has been attached yet, complete these steps once you create your empty repository on GitHub:

### Step A — Push `main` and Feature Branches to GitHub
```powershell
git remote add origin https://github.com/<your-username>/wellvium-content-planner.git
git push -u origin main
git push -u origin feature/factory-pattern-and-mocks feature/publishing-goals feature/github-actions-ci
```

### Step B — Demonstrate 1 Rejected/Revised PR + 1 Accepted PR with Passing CI
1. Create a small branch for a Pull Request review demonstration:
   ```powershell
   git checkout -b feature/goal-notes-validation
   ```
2. Make a small intentional improvement (or initially omit a test/check to trigger a PR review request-changes comment, push it, open PR #1 on GitHub, leave a review requesting changes / close as rejected or push a revision commit), then open & merge PR #2 cleanly after **Wellvium CI** (`GitHub Actions`) turns green!
3. Capture screenshots of:
   - GitHub **Branches** & **Commit Graph**
   - **Pull Request #1** (Review requesting changes / rejected or revised)
   - **Pull Request #2** (Accepted & Merged with green GitHub Actions CI check)
   - **GitHub Actions** workflow run log passing all steps
   Save them into `evidence/03-implementation/git-github/`.
