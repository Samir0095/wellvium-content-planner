import { expect, test } from "@playwright/test";

test.describe("Wellvium Content Planner — End-to-End Creator Workflow", () => {
  test("TC-03 & TC-14: complete lifecycle from Idea creation to Manual Performance Analytics and Dashboard verification", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    // 1. Dashboard loads cleanly with empty initial state
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    // 2. Navigate to Content Ideas and create two ideas (one to keep, one to edit & delete)
    await page.getByRole("link", { name: "Content Ideas" }).click();
    await expect(page).toHaveURL(/\/ideas/);

    await page.getByRole("button", { name: "New Idea" }).click();
    const createDialog = page.getByRole("dialog");
    await createDialog.getByLabel(/Title/i).fill("Cold Shower Dopamine Spike");
    await createDialog.getByLabel(/Category/i).selectOption("Brain Health & Psychology");
    await createDialog.getByLabel(/Priority/i).selectOption("HIGH");
    await createDialog
      .getByLabel(/Description/i)
      .fill("Explain sustained norepinephrine and dopamine response.");
    await createDialog.getByRole("button", { name: "Create Idea" }).click();
    await expect(page.getByText("Content idea created successfully.")).toBeVisible();
    await expect(page.getByText("Cold Shower Dopamine Spike")).toBeVisible();

    // Create second idea -> Edit -> Delete with confirmation (TC-03)
    await page.getByRole("button", { name: "New Idea" }).click();
    const secondDialog = page.getByRole("dialog");
    await secondDialog.getByLabel(/Title/i).fill("Temporary Idea Draft");
    await secondDialog.getByRole("button", { name: "Create Idea" }).click();
    await expect(page.getByText("Temporary Idea Draft")).toBeVisible();

    await page.getByRole("button", { name: "Edit Temporary Idea Draft" }).click();
    const editDialog = page.getByRole("dialog");
    await editDialog.getByLabel(/Title/i).fill("Edited Temporary Draft");
    await editDialog.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Edited Temporary Draft")).toBeVisible();

    await page.getByRole("button", { name: "Delete Edited Temporary Draft" }).click();
    await expect(page.getByText("Delete Content Idea?")).toBeVisible();
    await page.getByRole("button", { name: "Confirm Delete" }).click();
    await expect(page.getByText("Content idea deleted.")).toBeVisible();
    await expect(page.getByText("Edited Temporary Draft")).not.toBeVisible();

    // Search & filter
    await page.getByLabel("Search ideas by title").fill("Dopamine");
    await expect(page.getByText("Cold Shower Dopamine Spike")).toBeVisible();
    await page.getByLabel("Search ideas by title").fill("");

    // 3. Navigate to Scripts -> Write script -> auto-transitions IDEA -> SCRIPTED
    await page.getByRole("link", { name: "Scripts" }).click();
    await expect(page).toHaveURL(/\/scripts/);

    await page.getByLabel(/Speaking Pace/i).fill("120");
    await page
      .getByLabel(/Video Title/i)
      .fill("Why Cold Water Boosts Focus for Hours");
    await page
      .getByLabel(/Video Narration/i)
      .fill("Cold exposure triggers a steady dopamine rise without the crash of sugar.");
    await page
      .getByLabel(/Scene-by-Scene Visual Instructions/i)
      .fill("Scene 1: Cold plunge clip. Scene 2: Dopamine curve graphic.");
    await page.getByRole("button", { name: "Save Script" }).click();
    await expect(page.getByText("Script created and linked idea updated.")).toBeVisible();
    await expect(page.getByTestId("script-word-count")).toHaveText("12 words");

    // 4. Advance lifecycle SCRIPTED -> READY_FOR_PUBLISHING via State Pattern UI button
    await page.getByRole("link", { name: "Content Ideas" }).click();
    await page
      .getByRole("button", { name: /Ready for Publishing/i })
      .first()
      .click();
    await expect(
      page.getByText(/transitioned to Ready for Publishing/i)
    ).toBeVisible();

    // 5. Schedule across 2 platforms in Publishing Tracker (within 24h to trigger deadline reminder)
    await page.getByRole("link", { name: "Publishing" }).click();
    await expect(page).toHaveURL(/\/publishing/);

    const scheduleBtn = page.getByRole("button", { name: "Schedule Video" });
    await expect(scheduleBtn).toBeEnabled();
    await scheduleBtn.click();

    const schedDialog = page.getByRole("dialog");
    const igCheckbox = schedDialog.getByLabel("Instagram Reels");
    await igCheckbox.check();
    await expect(igCheckbox).toBeChecked();
    await schedDialog.getByRole("button", { name: "Save Schedule" }).click();
    await expect(
      page.getByText("Scheduled 2 platform publication record(s).")
    ).toBeVisible();

    // 6. Visit Dashboard to trigger Observer deadline reminder (twice to verify no duplicates)
    await page.getByRole("link", { name: "Dashboard" }).click();
    await expect(page.getByText(/Upcoming YouTube Shorts Deadline/i)).toBeVisible();
    const initialDeadlineCount = await page
      .getByText(/Upcoming YouTube Shorts Deadline/i)
      .count();
    expect(initialDeadlineCount).toBe(1);

    await page.getByRole("button", { name: /Refresh & Check Deadlines/i }).click();
    await expect(page.getByText(/Upcoming YouTube Shorts Deadline/i)).toHaveCount(1);

    // 7. Mark YouTube Shorts publication as PUBLISHED with URL
    await page.getByRole("link", { name: "Publishing" }).click();
    await page.getByRole("button", { name: "Mark Published" }).first().click();
    await page
      .getByLabel(/Published Video URL/i)
      .fill("https://youtube.com/shorts/dopamine-test");
    await page.getByRole("button", { name: "Confirm Published" }).click();
    await expect(
      page.getByText("Publication marked as published and URL saved.")
    ).toBeVisible();

    // 8. Log Manual Performance Metrics in Analytics
    await page.getByRole("link", { name: "Analytics" }).click();
    await expect(page).toHaveURL(/\/analytics/);
    await expect(page.getByText("Manually Entered Metrics")).toBeVisible();
    const logMetricsBtn = page.getByRole("button", { name: "Log Manual Metrics" });
    await expect(logMetricsBtn).toBeEnabled();
    await logMetricsBtn.click();

    const metricsDialog = page.getByRole("dialog");
    await metricsDialog.getByLabel(/Views/i).fill("2000");
    await metricsDialog.getByLabel(/Likes/i).fill("150");
    await metricsDialog.getByLabel(/Comments/i).fill("30");
    await metricsDialog.getByLabel(/Shares/i).fill("20");
    await expect(metricsDialog.getByText("10.00%")).toBeVisible();
    await metricsDialog.getByRole("button", { name: "Save Manual Metrics" }).click();

    await expect(
      page.getByText("Manual metrics recorded (10.00% engagement rate).")
    ).toBeVisible();
    await expect(page.getByText("2,000").first()).toBeVisible();

    // 9. Verify Dashboard summary reflects complete workflow
    await page.getByRole("link", { name: "Dashboard" }).click();
    await expect(page.getByText("Total Content Ideas")).toBeVisible();
    await expect(page.getByText("10.00%").first()).toBeVisible();

    // 10. TC-30: Module 5 — Create, verify progress & pillar balance, and delete a Publishing Goal
    await page.getByRole("link", { name: "Goals" }).click();
    await expect(page).toHaveURL(/\/goals/);
    await expect(
      page.getByText("Wellvium Five-Pillar Content Balance")
    ).toBeVisible();

    await page.getByRole("button", { name: "New Goal" }).click();
    const goalDialog = page.getByRole("dialog");
    await goalDialog.getByLabel(/Goal Title/i).fill("Brain Health Launch Goal");
    await goalDialog
      .getByLabel(/Pillar Filter/i)
      .selectOption("Brain Health & Psychology");
    await goalDialog.getByLabel(/Target Videos/i).fill("1");
    await goalDialog.getByRole("button", { name: "Create Goal" }).click();

    await expect(page.getByText("Publishing goal created.")).toBeVisible();
    await expect(page.getByText("Brain Health Launch Goal")).toBeVisible();
    await expect(page.getByText("1 / 1 published videos")).toBeVisible();
    await expect(page.getByText("Achieved")).toBeVisible();

    await page.getByRole("button", { name: "Delete Brain Health Launch Goal" }).click();
    await page.getByRole("button", { name: "Confirm Delete" }).click();
    await expect(page.getByText("Publishing goal deleted.")).toBeVisible();
    await expect(page.getByText("Brain Health Launch Goal")).not.toBeVisible();

    expect(pageErrors).toEqual([]);
  });
});
