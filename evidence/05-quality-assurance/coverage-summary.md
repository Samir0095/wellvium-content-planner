# Coverage & Static Quality Summary — Wellvium Content Planner

- **TypeScript (`tsc --noEmit`):** Passed with 0 errors
- **ESLint (`npm.cmd run lint`):** Passed with 0 warnings or errors
- **Vitest Suite (`npm.cmd run test:coverage`):** 8 test files passed, 24 tests passed (100%)
- **V8 Coverage Breakdown:**
  - All tracked backend/pattern files: **86.45% Statements**, **73.86% Branches**, **96.05% Functions**, **86.45% Lines**
  - `src/services/`: **89.39% Statements**, **96.42% Functions**
  - `src/patterns/factory/`: **100% Statements**, **100% Branches**, **100% Functions** (`creators/` **87.69%**)
  - `src/patterns/state/` (core abstraction & context): **100% Statements**, **95.83% Branches**, **100% Functions**
  - `src/patterns/observer/` (runtime files `ContentEventSubject.ts`, `InAppNotificationObserver.ts`, `notificationBus.ts`): **100% Statements**, **100% Branches**, **100% Functions**
  - `src/models/`: **88.1% Statements**, **98.18% Functions**
  - `src/controllers/`: **82.4% Statements**, **96% Functions**
