# Project Setup & Architecture Verification

- **Framework:** Next.js 15.1.x (App Router), React 18.3.x, TypeScript 5.7.x (`strict: true`)
- **UI Styling & Charts:** Tailwind CSS 3.4.x, DaisyUI 4.12.x, Recharts 2.15.x, Lucide Icons
- **Persistence:** SQLite + Prisma ORM 5.22.x
- **Testing Stack:** Vitest 2.1.x (`@vitest/coverage-v8`), React Testing Library 16.x, Playwright 1.49.x (Chromium)
- **MVC Structure Verified:**
  - Views: `src/app/**/page.tsx`, `src/components/**`
  - Controllers: `src/app/api/**/route.ts`, `src/controllers/**`
  - Services & Patterns: `src/services/**`, `src/patterns/state/**`, `src/patterns/observer/**`, `src/patterns/factory/**`
  - Models & Validators: `src/models/**`, `prisma/schema.prisma`
- **CI/CD Workflow:** `.github/workflows/ci.yml` (`Wellvium CI`)
