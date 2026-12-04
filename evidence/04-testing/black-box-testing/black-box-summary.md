# Black-Box Testing Summary (`TC-01`–`TC-14`, `TC-28`–`TC-30`)

All 17 Black-Box functional, equivalence-partitioning, and boundary-value test cases were executed against real service/controller APIs, mocked units, React components, and the Chromium browser via Playwright:

- **Idea Management (`TC-01`–`TC-04`):** Verified creation, empty-title/invalid-category rejection (`400`), editing, confirmation deletion, title search, and category/status filtering.
- **Script Management (`TC-05`–`TC-06`):** Verified 1-to-1 script creation, `IDEA` → `SCRIPTED` transition, `0` words (`00:00`) boundary, and `140` words at `140` WPM (`01:00`).
- **Publishing Tracker (`TC-07`–`TC-10`):** Verified scheduling 3 platforms creates 3 distinct DB rows, invalid schedule rejection (`400`), valid `PUBLISHED` update with URL, and malformed URL rejection (`400`).
- **Performance Analytics (`TC-11`–`TC-13`):** Verified Engagement Rate `((80+15+5)/1000)*100 = 10%`, negative metric rejection (`400`), platform/date-range filtering, and top-video ranking.
- **Publishing Goals & Pillar Balance (`TC-28`–`TC-30`):** Verified goal validation (`targetCount > 0`, valid dates), progress calculation, 5-pillar balance counts, and deduplicated `GOAL_ACHIEVED` notification.
- **Full 5-Module Workflow E2E (`TC-14`, `TC-30`):** Verified end-to-end creator workflow across all 5 modules in Chromium (`1 passed (1.4m)`).
