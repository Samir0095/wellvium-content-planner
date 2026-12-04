import { PLATFORMS, type Platform } from "@/lib/constants";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { performanceModel } from "@/models/performanceModel";
import { publicationModel } from "@/models/publicationModel";
import { parseDateInput, validatePerformanceMetricInput } from "@/models/validators";
import { calculateEngagementRate } from "@/services/analyticsMetrics";
import type { PerformanceMetricDTO, PlatformComparisonDTO } from "@/types/domain";

export interface AnalyticsReportDTO {
  metrics: PerformanceMetricDTO[];
  platformComparison: PlatformComparisonDTO[];
  topVideos: PerformanceMetricDTO[];
  summary: {
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    totalShares: number;
    averageEngagementRate: number;
    totalEntries: number;
  };
}

export const analyticsService = {
  async recordMetric(payload: Record<string, unknown>): Promise<PerformanceMetricDTO> {
    const valid = validatePerformanceMetricInput(payload);

    const publication = await publicationModel.findById(valid.publicationId);
    if (!publication) {
      throw new NotFoundError(`Publication #${valid.publicationId} not found.`);
    }
    if (publication.status !== "PUBLISHED") {
      throw new ValidationError(
        "Performance metrics can only be recorded for published videos."
      );
    }

    const engagementRate = calculateEngagementRate(
      valid.views,
      valid.likes,
      valid.comments,
      valid.shares
    );

    return performanceModel.create({
      ...valid,
      engagementRate,
    });
  },

  async getAnalyticsReport(query: {
    platform?: string;
    from?: string;
    to?: string;
  }): Promise<AnalyticsReportDTO> {
    const from = query.from ? parseDateInput(query.from, "from") : undefined;
    let to = query.to ? parseDateInput(query.to, "to") : undefined;
    if (to && query.to && query.to.length <= 10) {
      to = new Date(`${query.to}T23:59:59.999Z`);
    }

    if (from && to && from > to) {
      throw new ValidationError("Start date cannot be after end date.");
    }

    const metrics = await performanceModel.findAllFiltered({
      platform: query.platform,
      from,
      to,
    });

    const platformMap = new Map<
      Platform,
      {
        views: number;
        likes: number;
        comments: number;
        shares: number;
        engagementSum: number;
        count: number;
      }
    >();

    for (const p of PLATFORMS) {
      platformMap.set(p, {
        views: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        engagementSum: 0,
        count: 0,
      });
    }

    let totalViews = 0;
    let totalLikes = 0;
    let totalComments = 0;
    let totalShares = 0;
    let engagementSum = 0;

    for (const m of metrics) {
      totalViews += m.views;
      totalLikes += m.likes;
      totalComments += m.comments;
      totalShares += m.shares;
      engagementSum += m.engagementRate;

      if (m.platform && platformMap.has(m.platform)) {
        const entry = platformMap.get(m.platform)!;
        entry.views += m.views;
        entry.likes += m.likes;
        entry.comments += m.comments;
        entry.shares += m.shares;
        entry.engagementSum += m.engagementRate;
        entry.count += 1;
      }
    }

    const platformComparison: PlatformComparisonDTO[] = PLATFORMS.map((platform) => {
      const bucket = platformMap.get(platform)!;
      return {
        platform,
        totalViews: bucket.views,
        totalLikes: bucket.likes,
        totalComments: bucket.comments,
        totalShares: bucket.shares,
        avgEngagementRate:
          bucket.count > 0 ? Number((bucket.engagementSum / bucket.count).toFixed(2)) : 0,
        entriesCount: bucket.count,
      };
    });

    const topVideos = [...metrics]
      .sort((a, b) => {
        if (b.views !== a.views) return b.views - a.views;
        return b.engagementRate - a.engagementRate;
      })
      .slice(0, 10);

    return {
      metrics,
      platformComparison,
      topVideos,
      summary: {
        totalViews,
        totalLikes,
        totalComments,
        totalShares,
        averageEngagementRate:
          metrics.length > 0 ? Number((engagementSum / metrics.length).toFixed(2)) : 0,
        totalEntries: metrics.length,
      },
    };
  },
};
