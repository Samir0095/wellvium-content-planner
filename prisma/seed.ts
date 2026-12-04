import { PrismaClient } from "@prisma/client";
import { calculateEngagementRate } from "../src/services/analyticsMetrics";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Wellvium Content Planner database...");

  await prisma.notification.deleteMany();
  await prisma.publishingGoal.deleteMany();
  await prisma.performanceMetric.deleteMany();
  await prisma.publication.deleteMany();
  await prisma.script.deleteMany();
  await prisma.contentIdea.deleteMany();

  const now = new Date();
  const hoursFromNow = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000);
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  // 1. PUBLISHED content across 3 platforms with metrics
  const idea1 = await prisma.contentIdea.create({
    data: {
      title: "Why Morning Sunlight Sets Your 16-Hour Sleep Clock",
      description: "Explain melanopsin ganglion cells and morning cortisol pulse in 55 seconds.",
      category: "Sleep & Recovery",
      priority: "HIGH",
      status: "PUBLISHED",
    },
  });

  await prisma.script.create({
    data: {
      contentIdeaId: idea1.id,
      videoTitle: "Fix Your Sleep in 10 Minutes Every Morning",
      content:
        "Most people think sleep starts at night, but it actually begins within thirty minutes of waking up. When natural outdoor sunlight hits the receptors in your eyes, your brain triggers a healthy morning cortisol pulse and starts a sixteen-hour countdown timer for melatonin release. Even on a cloudy morning, outdoor light is ten times brighter than indoor bulbs. Step outside for ten minutes without sunglasses and watch your energy and deep sleep transform.",
      visualInstructions:
        "Scene 1 (0-5s): Creator stepping onto balcony in morning light.\nScene 2 (5-25s): Simple diagram of eye -> brain -> melatonin timer.\nScene 3 (25-45s): Side-by-side lux meter comparison indoor vs cloudy outdoor.\nScene 4 (45-55s): Callout card '10 mins outdoor light before coffee'.",
      wpmAssumption: 140,
    },
  });

  const pub1YT = await prisma.publication.create({
    data: {
      contentIdeaId: idea1.id,
      platform: "YouTube Shorts",
      scheduledAt: daysAgo(5),
      publishedAt: daysAgo(5),
      publishedUrl: "https://youtube.com/shorts/wellvium-morning-sunlight",
      status: "PUBLISHED",
    },
  });

  const pub1IG = await prisma.publication.create({
    data: {
      contentIdeaId: idea1.id,
      platform: "Instagram Reels",
      scheduledAt: daysAgo(4),
      publishedAt: daysAgo(4),
      publishedUrl: "https://instagram.com/reel/wellvium-morning-sunlight",
      status: "PUBLISHED",
    },
  });

  const pub1TT = await prisma.publication.create({
    data: {
      contentIdeaId: idea1.id,
      platform: "TikTok",
      scheduledAt: daysAgo(3),
      publishedAt: daysAgo(3),
      publishedUrl: "https://tiktok.com/@wellvium/video/1001",
      status: "PUBLISHED",
    },
  });

  await prisma.performanceMetric.createMany({
    data: [
      {
        publicationId: pub1YT.id,
        views: 18400,
        likes: 1120,
        comments: 64,
        shares: 190,
        engagementRate: calculateEngagementRate(18400, 1120, 64, 190),
        recordedAt: daysAgo(2),
      },
      {
        publicationId: pub1IG.id,
        views: 12500,
        likes: 890,
        comments: 42,
        shares: 215,
        engagementRate: calculateEngagementRate(12500, 890, 42, 215),
        recordedAt: daysAgo(2),
      },
      {
        publicationId: pub1TT.id,
        views: 24900,
        likes: 1740,
        comments: 118,
        shares: 410,
        engagementRate: calculateEngagementRate(24900, 1740, 118, 410),
        recordedAt: daysAgo(1),
      },
    ],
  });

  // 2. READY_FOR_PUBLISHING with upcoming scheduled platforms (1 within 48h reminder window)
  const idea2 = await prisma.contentIdea.create({
    data: {
      title: "3 Micro-Habits That Lower Cortisol in 90 Seconds",
      description: "Physiological sigh, panoramic vision, and shoulder drop reset.",
      category: "Brain Health & Psychology",
      priority: "HIGH",
      status: "READY_FOR_PUBLISHING",
    },
  });

  await prisma.script.create({
    data: {
      contentIdeaId: idea2.id,
      videoTitle: "Reset Stress in 90 Seconds (Backed by Neuroscience)",
      content:
        "When stress spikes mid-workday, telling yourself to calm down rarely works because your nervous system responds to physical signals faster than thoughts. Try this three-step reset. First, take two quick inhales through your nose followed by one long slow exhale. Second, soften your gaze into panoramic vision instead of staring at one screen. Third, drop your shoulders and unclench your jaw.",
      visualInstructions:
        "Scene 1: Split-screen stressed desk worker vs calm breathing cue.\nScene 2: Animated inhale-inhale-exhale waveform.\nScene 3: Wide-angle lens zoom-out for panoramic vision demo.",
      wpmAssumption: 145,
    },
  });

  await prisma.publication.create({
    data: {
      contentIdeaId: idea2.id,
      platform: "YouTube Shorts",
      scheduledAt: hoursFromNow(18),
      status: "SCHEDULED",
    },
  });

  await prisma.publication.create({
    data: {
      contentIdeaId: idea2.id,
      platform: "Facebook Reels",
      scheduledAt: hoursFromNow(96),
      status: "SCHEDULED",
    },
  });

  // 3. SCRIPTED content
  const idea3 = await prisma.contentIdea.create({
    data: {
      title: "Protein Timing vs Total Daily Intake: What Science Says",
      description: "Debunking the 30-minute post-workout anabolic window myth.",
      category: "Nutrition & Fitness",
      priority: "MEDIUM",
      status: "SCRIPTED",
    },
  });

  await prisma.script.create({
    data: {
      contentIdeaId: idea3.id,
      videoTitle: "Stop Stressing About the 30-Minute Protein Window",
      content:
        "For years gym culture claimed that if you miss your protein shake within thirty minutes of training, your workout is wasted. Modern sports nutrition research shows total daily protein matters far more than an exact thirty-minute window, as long as you eat balanced protein meals spaced evenly across the day.",
      visualInstructions:
        "Scene 1: Timer overlay ticking down on shaker bottle.\nScene 2: Bar chart comparing total daily protein vs strict timing.",
      wpmAssumption: 140,
    },
  });

  // 4 & 5. IDEA stage content
  await prisma.contentIdea.create({
    data: {
      title: "Why Your Heart Rate Drops When You Splash Cold Water",
      description: "Mammalian dive reflex and vagus nerve activation explained visually.",
      category: "Human Body & Health Facts",
      priority: "MEDIUM",
      status: "IDEA",
    },
  });

  await prisma.contentIdea.create({
    data: {
      title: "The 20-20-20 Eye Recovery Rule for Screen Workers",
      description: "Quick visual reminder for remote workers in US/UK/CA/AU.",
      category: "Healthy Habits & Lifestyle",
      priority: "LOW",
      status: "IDEA",
    },
  });

  await prisma.notification.create({
    data: {
      contentIdeaId: idea1.id,
      eventType: "STATUS_CHANGED",
      title: "Content Lifecycle Updated",
      message: `"${idea1.title}" moved from READY_FOR_PUBLISHING to PUBLISHED.`,
      isRead: true,
    },
  });

  await prisma.publishingGoal.createMany({
    data: [
      {
        title: "Weekly Multi-Platform Consistency",
        category: "ALL",
        platform: "ALL",
        targetCount: 4,
        periodStart: daysAgo(7),
        periodEnd: hoursFromNow(72),
        notes: "Maintain at least 4 short-form uploads across all platforms.",
      },
      {
        title: "Sleep & Recovery Pillar Focus",
        category: "Sleep & Recovery",
        platform: "YouTube Shorts",
        targetCount: 1,
        periodStart: daysAgo(7),
        periodEnd: hoursFromNow(72),
        notes: "Ensure weekly Sleep & Recovery presence on YouTube Shorts.",
      },
    ],
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
