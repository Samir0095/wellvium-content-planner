// @vitest-environment node
import { execSync } from "child_process";
import fs from "fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const testDbPath = vi.hoisted(() => {
  const normalizedCwd = process.cwd().replace(/\\/g, "/");
  const dbFile = `${normalizedCwd}/prisma/test.db`;
  process.env.DATABASE_URL = `file:${dbFile}`;
  return dbFile;
});

import { analyticsController } from "@/controllers/analyticsController";
import { dashboardController, notificationController } from "@/controllers/dashboardController";
import { goalController } from "@/controllers/goalController";
import { ideaController } from "@/controllers/ideaController";
import { publishingController } from "@/controllers/publishingController";
import { scriptController } from "@/controllers/scriptController";
import { prisma } from "@/lib/prisma";

function jsonReq(url: string, method: string, body?: unknown): Request {
  return new Request(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("Integration Tests — Controllers, Services, Patterns & SQLite DB", () => {
  beforeAll(() => {
    const npxBin = process.platform === "win32" ? "npx.cmd" : "npx";
    execSync(`${npxBin} prisma db push --force-reset --skip-generate`, {
      env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL },
      stdio: "pipe",
    });
  });

  beforeEach(async () => {
    await prisma.notification.deleteMany();
    await prisma.publishingGoal.deleteMany();
    await prisma.performanceMetric.deleteMany();
    await prisma.publication.deleteMany();
    await prisma.script.deleteMany();
    await prisma.contentIdea.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    if (fs.existsSync(testDbPath)) {
      try {
        fs.unlinkSync(testDbPath);
      } catch {
        // Ignore Windows handle release timing on test cleanup
      }
    }
  });

  it("TC-01, TC-02, TC-04, TC-24: creates, validates, searches, filters, and deletes ideas safely", async () => {
    const createRes = await ideaController.create(
      jsonReq("http://localhost/api/ideas", "POST", {
        title: "Morning Sunlight & Cortisol",
        description: "60s explainer",
        category: "Sleep & Recovery",
        priority: "HIGH",
      })
    );
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()).idea;
    expect(created.status).toBe("IDEA");

    await ideaController.create(
      jsonReq("http://localhost/api/ideas", "POST", {
        title: "Hydration & Brain Fog",
        description: "Electrolyte overview",
        category: "Brain Health & Psychology",
        priority: "MEDIUM",
      })
    );

    const invalidRes = await ideaController.create(
      jsonReq("http://localhost/api/ideas", "POST", {
        title: "   ",
        category: "Crypto News",
        priority: "HIGH",
      })
    );
    expect(invalidRes.status).toBe(400);

    const filterRes = await ideaController.list(
      new Request(
        "http://localhost/api/ideas?search=Sunlight&category=Sleep+%26+Recovery&status=IDEA"
      )
    );
    const filtered = (await filterRes.json()).ideas;
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe("Morning Sunlight & Cortisol");

    const missingDeleteRes = await ideaController.remove("99999");
    expect(missingDeleteRes.status).toBe(404);

    const malformedRes = await ideaController.create(
      new Request("http://localhost/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{bad-json",
      })
    );
    expect(malformedRes.status).toBe(400);
  });

  it("TC-05, TC-18, TC-23: creates linked script, transitions IDEA -> SCRIPTED, rejects invalid state skip & bad FK", async () => {
    const ideaRes = await ideaController.create(
      jsonReq("http://localhost/api/ideas", "POST", {
        title: "Sleep Latency Tip",
        category: "Sleep & Recovery",
        priority: "HIGH",
      })
    );
    const idea = (await ideaRes.json()).idea;

    // Invalid jump IDEA -> PUBLISHED via controller must return 400
    const badSkipRes = await ideaController.transition(
      jsonReq(`http://localhost/api/ideas/${idea.id}/transition`, "PATCH", {
        targetStatus: "PUBLISHED",
      }),
      String(idea.id)
    );
    expect(badSkipRes.status).toBe(400);

    // Create script transitions IDEA -> SCRIPTED + Observer notifies
    const scriptRes = await scriptController.create(
      jsonReq("http://localhost/api/scripts", "POST", {
        contentIdeaId: idea.id,
        videoTitle: "Fall Asleep Faster",
        content: "Dim your overhead lights ninety minutes before bedtime for deeper rest.",
        visualInstructions: "Scene 1: Lamp dimming",
        wpmAssumption: 120,
      })
    );
    expect(scriptRes.status).toBe(201);
    const scriptBody = (await scriptRes.json()).script;
    expect(scriptBody.wordCount).toBe(11);
    expect(scriptBody.ideaStatus).toBe("SCRIPTED");

    // Nonexistent FK must fail cleanly (404)
    const badFkRes = await scriptController.create(
      jsonReq("http://localhost/api/scripts", "POST", {
        contentIdeaId: 9999,
        videoTitle: "Orphan",
        content: "Body",
        visualInstructions: "Cue",
      })
    );
    expect(badFkRes.status).toBe(404);
  });

  it("TC-07, TC-08, TC-09, TC-10, TC-11, TC-12, TC-13, TC-22: full multi-platform publishing, analytics, and Observer deadline dedupe", async () => {
    const ideaRes = await ideaController.create(
      jsonReq("http://localhost/api/ideas", "POST", {
        title: "Vagus Nerve Cold Water",
        category: "Human Body & Health Facts",
        priority: "HIGH",
      })
    );
    const idea = (await ideaRes.json()).idea;

    // Advance IDEA -> SCRIPTED -> READY_FOR_PUBLISHING
    await ideaController.transition(
      jsonReq("http://localhost", "PATCH", { targetStatus: "SCRIPTED" }),
      String(idea.id)
    );
    await ideaController.transition(
      jsonReq("http://localhost", "PATCH", { targetStatus: "READY_FOR_PUBLISHING" }),
      String(idea.id)
    );

    // Invalid schedule rejected
    const badScheduleRes = await publishingController.schedule(
      jsonReq("http://localhost/api/publications", "POST", {
        contentIdeaId: idea.id,
        platforms: [],
        scheduledAt: "invalid-date",
      })
    );
    expect(badScheduleRes.status).toBe(400);

    // Schedule 3 platforms within 12 hours -> creates 3 separate DB rows
    const soon = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
    const schedRes = await publishingController.schedule(
      jsonReq("http://localhost/api/publications", "POST", {
        contentIdeaId: idea.id,
        platforms: ["YouTube Shorts", "Instagram Reels", "TikTok"],
        scheduledAt: soon,
      })
    );
    expect(schedRes.status).toBe(201);
    const pubs = (await schedRes.json()).publications;
    expect(pubs).toHaveLength(3);

    // Duplicate platform scheduling rejected (409 Conflict)
    const dupSchedRes = await publishingController.schedule(
      jsonReq("http://localhost/api/publications", "POST", {
        contentIdeaId: idea.id,
        platforms: ["YouTube Shorts"],
        scheduledAt: soon,
      })
    );
    expect(dupSchedRes.status).toBe(409);

    // TC-22: Calling dashboard twice creates deadline notifications ONCE per publication (no duplicates)
    const dash1 = await (await dashboardController.summary()).json();
    const deadlineCount1 = dash1.notifications.filter(
      (n: { eventType: string }) => n.eventType === "DEADLINE_APPROACHING"
    ).length;
    expect(deadlineCount1).toBe(3);

    const dash2 = await (await dashboardController.summary()).json();
    const deadlineCount2 = dash2.notifications.filter(
      (n: { eventType: string }) => n.eventType === "DEADLINE_APPROACHING"
    ).length;
    expect(deadlineCount2).toBe(3);

    // Mark notification read
    const firstNotifId = dash2.notifications[0].id;
    const readRes = await notificationController.markRead(String(firstNotifId));
    expect(readRes.status).toBe(200);

    // TC-10: Reject malformed URL when marking published
    const badUrlRes = await publishingController.update(
      jsonReq("http://localhost", "PATCH", {
        status: "PUBLISHED",
        publishedUrl: "not-a-valid-url",
      }),
      String(pubs[0].id)
    );
    expect(badUrlRes.status).toBe(400);

    // TC-09: Mark first publication PUBLISHED -> transitions idea to PUBLISHED
    const markPubRes1 = await publishingController.update(
      jsonReq("http://localhost", "PATCH", {
        status: "PUBLISHED",
        publishedAt: new Date().toISOString(),
        publishedUrl: "https://youtube.com/shorts/abc123",
      }),
      String(pubs[0].id)
    );
    expect(markPubRes1.status).toBe(200);
    const updatedPub1 = (await markPubRes1.json()).publication;
    expect(updatedPub1.status).toBe("PUBLISHED");
    expect(updatedPub1.ideaStatus).toBe("PUBLISHED");

    // Mark second platform PUBLISHED safely even when parent idea is already PUBLISHED
    const markPubRes2 = await publishingController.update(
      jsonReq("http://localhost", "PATCH", {
        status: "PUBLISHED",
        publishedAt: new Date().toISOString(),
        publishedUrl: "https://tiktok.com/@wellvium/video/123",
      }),
      String(pubs[2].id)
    );
    expect(markPubRes2.status).toBe(200);

    // TC-12: Reject negative views
    const badMetricRes = await analyticsController.record(
      jsonReq("http://localhost/api/analytics", "POST", {
        publicationId: pubs[0].id,
        views: -10,
        likes: 5,
        comments: 0,
        shares: 0,
      })
    );
    expect(badMetricRes.status).toBe(400);

    // TC-11: Record valid metrics & verify engagement rate calculation
    const metricRes1 = await analyticsController.record(
      jsonReq("http://localhost/api/analytics", "POST", {
        publicationId: pubs[0].id,
        views: 1000,
        likes: 80,
        comments: 15,
        shares: 5,
      })
    );
    expect(metricRes1.status).toBe(201);
    expect((await metricRes1.json()).metric.engagementRate).toBe(10);

    // TC-13: Filter analytics by platform and date range
    const todayIso = new Date().toISOString().slice(0, 10);
    const filteredReportRes = await analyticsController.report(
      new Request(
        `http://localhost/api/analytics?platform=YouTube+Shorts&from=${todayIso}&to=${todayIso}`
      )
    );
    const filteredReport = await filteredReportRes.json();
    expect(filteredReport.summary.totalViews).toBe(1000);
    expect(filteredReport.topVideos).toHaveLength(1);
    expect(filteredReport.topVideos[0].platform).toBe("YouTube Shorts");
  });

  it("covers idea update/get, script list/get/update, schedule edit, date validation, and notification mark-all-read", async () => {
    const idea = (
      await (
        await ideaController.create(
          jsonReq("http://localhost/api/ideas", "POST", {
            title: "Original Idea",
            description: "Initial notes",
            category: "Nutrition & Fitness",
            priority: "LOW",
          })
        )
      ).json()
    ).idea;

    const getIdeaRes = await ideaController.getById(String(idea.id));
    expect(getIdeaRes.status).toBe(200);

    const updIdeaRes = await ideaController.update(
      jsonReq("http://localhost", "PATCH", {
        title: "Updated Idea",
        priority: "HIGH",
      }),
      String(idea.id)
    );
    expect(updIdeaRes.status).toBe(200);
    expect((await updIdeaRes.json()).idea.title).toBe("Updated Idea");

    const script = (
      await (
        await scriptController.create(
          jsonReq("http://localhost/api/scripts", "POST", {
            contentIdeaId: idea.id,
            videoTitle: "V1 Title",
            content: "Four short spoken words",
            visualInstructions: "Scene 1",
            wpmAssumption: 120,
          })
        )
      ).json()
    ).script;

    expect((await scriptController.list()).status).toBe(200);
    expect((await scriptController.getById(String(script.id))).status).toBe(200);

    const updScriptRes = await scriptController.update(
      jsonReq("http://localhost", "PATCH", {
        videoTitle: "V2 Title",
        content: "Six spoken words in updated script",
        visualInstructions: "Scene 1 and 2",
        wpmAssumption: 120,
      }),
      String(script.id)
    );
    expect(updScriptRes.status).toBe(200);
    expect((await updScriptRes.json()).script.wordCount).toBe(6);

    const pub = (
      await (
        await publishingController.schedule(
          jsonReq("http://localhost/api/publications", "POST", {
            contentIdeaId: idea.id,
            platforms: ["Facebook Reels"],
            scheduledAt: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
          })
        )
      ).json()
    ).publications[0];

    const listPubRes = await publishingController.list(
      new Request("http://localhost/api/publications?status=SCHEDULED")
    );
    expect(listPubRes.status).toBe(200);
    expect((await listPubRes.json()).publications).toHaveLength(1);

    const editPubRes = await publishingController.update(
      jsonReq("http://localhost", "PATCH", {
        scheduledAt: new Date(Date.now() + 96 * 60 * 60 * 1000).toISOString(),
      }),
      String(pub.id)
    );
    expect(editPubRes.status).toBe(200);

    // Invalid date range in analytics rejected
    const badRangeRes = await analyticsController.report(
      new Request("http://localhost/api/analytics?from=2026-12-20&to=2026-12-01")
    );
    expect(badRangeRes.status).toBe(400);

    const notifListRes = await notificationController.list();
    expect(notifListRes.status).toBe(200);
    const markAllRes = await notificationController.markAllRead();
    expect(markAllRes.status).toBe(200);

    // Confirm delete removes idea cleanly
    const delRes = await ideaController.remove(String(idea.id));
    expect(delRes.status).toBe(200);
  });

  it("TC-29: evaluates Publishing Goals, 5-pillar balance, and deduplicated GOAL_ACHIEVED notifications", async () => {
    const idea = (
      await (
        await ideaController.create(
          jsonReq("http://localhost/api/ideas", "POST", {
            title: "Goal Tracking Video",
            category: "Sleep & Recovery",
            priority: "HIGH",
          })
        )
      ).json()
    ).idea;

    await ideaController.transition(
      jsonReq("http://localhost", "PATCH", { targetStatus: "SCRIPTED" }),
      String(idea.id)
    );
    await ideaController.transition(
      jsonReq("http://localhost", "PATCH", { targetStatus: "READY_FOR_PUBLISHING" }),
      String(idea.id)
    );

    const pub = (
      await (
        await publishingController.schedule(
          jsonReq("http://localhost/api/publications", "POST", {
            contentIdeaId: idea.id,
            platforms: ["YouTube Shorts"],
            scheduledAt: new Date().toISOString(),
          })
        )
      ).json()
    ).publications[0];

    await publishingController.update(
      jsonReq("http://localhost", "PATCH", {
        status: "PUBLISHED",
        publishedAt: new Date().toISOString(),
        publishedUrl: "https://youtube.com/shorts/goal-check",
      }),
      String(pub.id)
    );

    const today = new Date().toISOString().slice(0, 10);
    const goalRes = await goalController.create(
      jsonReq("http://localhost/api/goals", "POST", {
        title: "Sleep YouTube Target",
        category: "Sleep & Recovery",
        platform: "YouTube Shorts",
        targetCount: 1,
        periodStart: today,
        periodEnd: today,
      })
    );
    expect(goalRes.status).toBe(201);
    const createdGoal = (await goalRes.json()).goal;

    const overview1 = await (await goalController.overview()).json();
    expect(overview1.goals).toHaveLength(1);
    expect(overview1.goals[0].currentCount).toBe(1);
    expect(overview1.goals[0].isAchieved).toBe(true);
    expect(overview1.pillarBalance).toHaveLength(5);

    // Calling overview twice should not create duplicate GOAL_ACHIEVED notifications
    await goalController.overview();
    const notifs = await (await notificationController.list()).json();
    const goalNotifs = notifs.notifications.filter(
      (n: { eventType: string }) => n.eventType === "GOAL_ACHIEVED"
    );
    expect(goalNotifs).toHaveLength(1);

    const delGoalRes = await goalController.remove(String(createdGoal.id));
    expect(delGoalRes.status).toBe(200);
  });
});
