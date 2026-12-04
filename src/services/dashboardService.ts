import { DEADLINE_REMINDER_HOURS, type Platform } from "@/lib/constants";
import { contentIdeaModel } from "@/models/contentIdeaModel";
import { notificationModel } from "@/models/notificationModel";
import { publicationModel } from "@/models/publicationModel";
import { scriptModel } from "@/models/scriptModel";
import { contentEventSubject } from "@/patterns/observer";
import { analyticsService } from "@/services/analyticsService";
import type { DashboardSummaryDTO } from "@/types/domain";

export const dashboardService = {
  async getDashboardSummary(): Promise<DashboardSummaryDTO> {
    // Evaluate approaching deadlines via Observer Pattern (deduplicated per day/publication)
    const upcomingDueSoon = await publicationModel.findUpcomingWithinHours(
      DEADLINE_REMINDER_HOURS
    );
    for (const pub of upcomingDueSoon) {
      await contentEventSubject.notify({
        type: "DEADLINE_APPROACHING",
        contentIdeaId: pub.contentIdeaId,
        publicationId: pub.id,
        ideaTitle: pub.ideaTitle ?? `Idea #${pub.contentIdeaId}`,
        platform: pub.platform,
        scheduledAt: new Date(pub.scheduledAt),
      });
    }

    const [
      totalIdeas,
      scriptsCreated,
      upcomingPublications,
      publishedVideos,
      recentIdeas,
      allUpcoming,
      analyticsReport,
      notifications,
      unreadCount,
    ] = await Promise.all([
      contentIdeaModel.countAll(),
      scriptModel.countAll(),
      publicationModel.countUpcoming(),
      publicationModel.countPublished(),
      contentIdeaModel.findRecent(5),
      publicationModel.findAll("SCHEDULED"),
      analyticsService.getAnalyticsReport({}),
      notificationModel.listRecent(15),
      notificationModel.countUnread(),
    ]);

    const sortedPlatforms = [...analyticsReport.platformComparison].sort(
      (a, b) => b.totalViews - a.totalViews
    );
    const topPlatform: Platform | null =
      sortedPlatforms.length > 0 && sortedPlatforms[0].entriesCount > 0
        ? sortedPlatforms[0].platform
        : null;

    return {
      counts: {
        totalIdeas,
        scriptsCreated,
        upcomingPublications,
        publishedVideos,
      },
      recentIdeas,
      upcomingSchedule: allUpcoming.slice(0, 5),
      performanceSummary: {
        totalViews: analyticsReport.summary.totalViews,
        averageEngagementRate: analyticsReport.summary.averageEngagementRate,
        topPlatform,
        totalMetricsLogged: analyticsReport.summary.totalEntries,
      },
      notifications,
      unreadCount,
    };
  },
};
